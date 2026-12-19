import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  api,
  control,
  digest,
  manifest,
  manifestDigest,
  reference,
  source,
  vectors,
} from "./oracle.ts";

const direction = "docs/production2/direction.md";
const members = manifest.packets.flatMap((p) => p.members);
const fileNames = members.map((m) => m.path);
const inputs = Object.fromEntries(
  [...fileNames, direction].map((path) => [path, readFileSync(path)]),
);
const checksums = (names: string[]) =>
  digest(
    `${names
      .toSorted()
      .map((path) => [digest(inputs[path]), path].join("  "))
      .join("\n")}\n`,
  );
const observe = (value: unknown, path: string) =>
  path.split(".").reduce<unknown>((item, key) => {
    assert(
      item !== null && typeof item === "object" && Object.hasOwn(item, key),
      `missing reading ${path}`,
    );
    return Reflect.get(item, key);
  }, value);

control(
  "joins",
  manifest,
  (p) => {
    p.packets[3].members[12].owner = "Mission";
  },
  (p) => {
    const lock = readFileSync("docs/production2/lock/contracts.ndjson", "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
    assert.deepEqual(
      p.packets.map((x) => [x.packet, x.owner, x.members.map((m) => m.owner)]),
      lock.map((row) => row.slice(0, 3)),
      "each signed producer must occur once in contract order",
    );
    assert.deepEqual(
      p.packets.map((x) => x.members.length),
      [3, 8, 5, 13, 9, 9],
    );
    assert.equal(checksums(fileNames), p.proposals);
    assert.equal(
      checksums([direction, ...fileNames.filter((f) => /C4\.(Director|Spark)\//.test(f))]),
      p.sourcePack,
    );
    assert.equal(digest(JSON.stringify(p)), manifestDigest);
  },
);

for (const { packet, members: rows } of manifest.packets)
  for (const m of rows) {
    test(`A2 control ${m.id} can supply ${m.consumer} without the producer module`, () => {
      const p = JSON.parse(inputs[m.path].toString("utf8"));
      assert.equal(digest(inputs[m.path]), m.sha256);
      assert.equal(p.packet, packet);
      assert.equal(p.owner, m.owner);
      assert.equal(p.refusals.length, m.refusals);
      assert(m.refusals > 0);
      assert.equal(digest(JSON.stringify(observe(p.input, m.input))), m.inputSHA256);
      assert.deepEqual(observe(p.expected, m.project), m.value);
    });
  }

test("A2 control every signed join compares equal on both sides of the boundary", () => {
  const get = (id: string) => source(`A2.${id}`);
  for (const owner of ["Director", "Spark"]) {
    const rows = get(`C4.${owner}`).input.effects;
    assert.equal(rows.length, 40);
    assert.equal(digest(JSON.stringify(rows)), manifest.effects);
  }
  assert.deepEqual(get("C4.Spark").expected.budget, {
    fieldPixels: 524288,
    boardPixels: 131072,
    letterPixels: 262144,
  });
  for (const owner of ["Matter", "Mission", "Dispatch-B"]) {
    const { input, expected } = get(`C4.${owner}`);
    assert.equal(input.bell.trials.length, 24);
    assert.equal(digest(JSON.stringify(input.bell.trials)), manifest.bellInputs);
    assert.equal(digest(JSON.stringify(expected.bell.trials)), manifest.bellOutputs);
  }
  for (const owner of ["Rooms", "Wire"]) {
    const { input, expected } = get(`C5.${owner}`);
    assert.equal(digest(JSON.stringify([input.aligned, expected.aligned])), manifest.timing);
  }
  assert.deepEqual(get("C2.Director").expected.audible, get("C2.Spark").expected.attacks);
  assert.deepEqual(
    get("C5.Decisions").expected.requoted.route,
    get("C6.Decisions").expected.preview.route,
  );
  assert.deepEqual(
    get("C3.Atlas").expected.ledger.scores,
    get("C3.Habitat").expected.verdict.scores,
  );
  const original = get("C1.PressEditor").input.reservation;
  assert.equal(vectors.C1.sample.grant.original, original.sample);
  assert.equal(vectors.C1.sample.grant.id, original.grant);
});

test("portable manifest verification rejects real byte drift, stale observations and an incomplete inventory", async () => {
  const { verifyManifest } = await api();
  const published = { inputs, vectors };
  assert.deepEqual(
    await verifyManifest(manifest, published, manifestDigest),
    members.map(({ id, consumer, value }) => ({ id, consumer, value })),
  );
  for (const m of members) {
    const missing = { ...inputs };
    delete missing[m.path];
    await assert.rejects(verifyManifest(manifest, { inputs: missing, vectors }, manifestDigest), {
      code: "manifest",
    });
  }
  const drift = { ...inputs, [direction]: Buffer.concat([inputs[direction], Buffer.from(" ")]) };
  await assert.rejects(verifyManifest(manifest, { inputs: drift, vectors }, manifestDigest), {
    code: "manifest",
  });
  const name = members[1].path;
  const changed = { ...inputs, [name]: Buffer.concat([inputs[name], Buffer.from("\n")]) };
  await assert.rejects(verifyManifest(manifest, { inputs: changed, vectors }, manifestDigest), {
    code: "manifest",
  });
  const stale = structuredClone(vectors);
  stale.C2.operations[0][1]++;
  await assert.rejects(verifyManifest(manifest, { inputs, vectors: stale }, manifestDigest), {
    code: "manifest",
  });
  const falseOwner = structuredClone(manifest);
  falseOwner.packets[0].members[1].owner = "Integrator";
  await assert.rejects(verifyManifest(falseOwner, published, manifestDigest), { code: "manifest" });
  // Even a newly signed inventory must agree with each producer's observation.
  for (const alter of [
    (x: typeof manifest) => {
      x.packets[2].members[1].project = "ledger.fares";
    },
    (x: typeof manifest) => {
      x.packets[3].members.pop();
    },
    (x: typeof manifest) => {
      x.packets[3].requires.push("C6.v1");
    },
    (x: typeof manifest) => {
      x.effects = x.sourcePack;
    },
    (x: typeof manifest) => {
      x.timing = x.bellInputs;
    },
    (x: typeof manifest) => {
      x.bellOutputs = x.bellInputs;
    },
    (x: typeof manifest) => {
      x.packets[2].members.reverse();
    },
  ]) {
    const replaced = structuredClone(manifest);
    alter(replaced);
    await assert.rejects(verifyManifest(replaced, published, digest(JSON.stringify(replaced))), {
      code: "manifest",
    });
  }
});

test("versioned changes re-open the transitive consumers and leave unrelated predecessors untouched", async () => {
  const { affectedPackets } = await api();
  const changed = structuredClone(manifest);
  assert.deepEqual(affectedPackets(manifest, changed), []);
  changed.packets[4].members[1].sha256 = "0".repeat(64);
  assert.deepEqual(affectedPackets(manifest, changed), ["C5", "C6"]);
  changed.packets[3].packet = "C4.v2";
  assert.deepEqual(affectedPackets(manifest, changed), ["C4", "C5", "C6"]);
  changed.packets[0].fixtures[0].bytes++;
  assert.deepEqual(affectedPackets(manifest, changed), ["C1", "C2", "C3", "C4", "C5", "C6"]);
});

test("reader rejects ambiguous or out-of-bounds encodings before accepting a packet", async () => {
  const { decodePacket, encodePacket } = await api();
  const b = reference("command"),
    s = b.toString();
  for (const bytes of [
    Buffer.from(`${s}\n`),
    Buffer.concat([Buffer.from([239, 187, 191]), b]),
    Buffer.from([0xc0, 0xaf]),
    Buffer.from(s.replace('"x":-127', '"x":-127.0')),
    Buffer.from(s.replace('"x":-127', '"x":-127,"x":-127')),
    Buffer.from(s.replace('"x":-127', '"x":-0')),
    Buffer.from(s.replace('"x":-127', '"x":-1.27e2')),
    Buffer.from(JSON.stringify(Object.fromEntries(Object.entries(vectors.command).reverse()))),
    Buffer.alloc(1048577),
    b.subarray(0, -1),
  ]) {
    assert.notDeepEqual(bytes, b);
    await assert.rejects(decodePacket(bytes), { code: "bytes" });
  }
  for (const bad of [
    NaN,
    Infinity,
    undefined,
    -0,
    3.5,
    1n,
    Symbol("invalid"),
    "\ud800",
    "🌍".repeat(1025),
  ]) {
    const v = { ...vectors.command, command: { ...vectors.command.command, sequence: bad } };
    await assert.rejects(encodePacket(v), { code: "bytes" });
  }
  const cycle: Record<string, unknown> = {};
  cycle.self = cycle;
  const hidden = Object.defineProperty({ ...vectors.C1 }, "extra", { value: 1, enumerable: false });
  const prototyped = Object.assign(Object.create({ extra: 1 }), vectors.C1);
  const deep = Array.from({ length: 34 }).reduce<unknown>((child) => [child], null);
  for (const bad of [cycle, hidden, prototyped, deep])
    await assert.rejects(encodePacket(bad), { code: "bytes" });
  await assert.rejects(decodePacket(Buffer.from(s.replace("C4.v1", "C4.v9"))), { code: "version" });
  await assert.rejects(encodePacket({ packet: "Classic" }), { code: "version" });
});

control(
  "revision 4 evidence",
  manifest,
  (m) => {
    m.revision = 1;
  },
  (m) => {
    assert.equal(m.revision, 4, "old evidence cannot be installed as the current inventory");
    for (const v of Object.values(vectors)) assert.equal(v.evidence, 4);
    assert.equal(digest(JSON.stringify(m)), manifestDigest);
  },
);
test("changing evidence reopens every consumer and refuses the previous inventory", async () => {
  const { affectedPackets, verifyManifest } = await api();
  for (const revision of [1, 2, 3, 5]) {
    const old = { ...manifest, revision };
    assert.deepEqual(affectedPackets(old, manifest), ["C1", "C2", "C3", "C4", "C5", "C6"]);
    await assert.rejects(verifyManifest(old, { inputs, vectors }, digest(JSON.stringify(old))), {
      code: "manifest",
    });
  }
});
test("a locally rehashed sample still has to match the independent consumer and authority observations", async () => {
  const { verifyManifest } = await api();
  type V = typeof vectors;
  const drift: Array<[keyof V, (p: V) => void]> = [
    [
      "C2",
      (p) => {
        p.C2.profile.changes[0][1] = 600;
        p.C2.dimensionsMm[0] = 1400;
        p.C2.hulls[0].boundsMm = [-700, -200, 700, 200];
        for (const view of Object.values(p.C2.readings)) view.resolved[0] = 1400;
      },
    ],
    [
      "C3",
      (p) => {
        p.C3.receipts[2].cause = "prior-A";
      },
    ],
    [
      "snapshot",
      (p) => {
        p.snapshot.warning.display.inputRevision++;
      },
    ],
    [
      "C5",
      (p) => {
        p.C5.requests[0].price = 2;
        p.C5.requests[0].delta = -2;
      },
    ],
    [
      "C6",
      (p) => {
        p.C6.atlas.sites[2].name = p.C6.quote.arrival = p.C6.travelOnly.arrival = "Not Axle Room";
        p.C6.atlasDigest = digest(JSON.stringify(p.C6.atlas));
      },
    ],
  ];
  for (const [name, alter] of drift) {
    const changed = structuredClone(vectors);
    alter(changed);
    const next = structuredClone(manifest);
    const ref = next.packets.flatMap((p) => p.fixtures).find((f) => f.name === name);
    assert(ref);
    const bytes = Buffer.from(JSON.stringify(changed[name]));
    ref.sha256 = digest(bytes);
    ref.bytes = bytes.length;
    assert.notEqual(ref.sha256, digest(reference(name)));
    await assert.rejects(
      verifyManifest(next, { inputs, vectors: changed }, digest(JSON.stringify(next))),
      { code: "manifest" },
    );
  }
});

type Witnesses = typeof vectors;
// Reissue every local digest after a semantic change. Even a candidate that
// passes isolated validation still has to agree with its independent source.
function correspondence(name: string, change: (v: Witnesses) => void) {
  test(`revision 3 source agreement | ${name}`, async () => {
    const { validatePacket, verifyManifest } = await api();
    const changed = structuredClone(vectors);
    change(changed);
    const next = structuredClone(manifest);
    for (const row of next.packets.flatMap((p) => p.fixtures)) {
      const key = row.name as keyof Witnesses;
      const value = changed[key];
      const bytes = JSON.stringify(value);
      if (row.sha256 === digest(bytes)) continue;
      assert.deepEqual(await validatePacket(value), value);
      row.sha256 = digest(bytes);
      row.bytes = Buffer.byteLength(bytes);
    }
    const refreshed = digest(JSON.stringify(next));
    assert.notEqual(refreshed, manifestDigest);
    await assert.rejects(verifyManifest(next, { inputs, vectors: changed }, refreshed), {
      code: "manifest",
    });
  });
}
function reissue(v: Witnesses) {
  const c = v.C1;
  const { credit, fileManifest, refs, registry, sample } = c;
  c.content = digest(JSON.stringify({ credit, fileManifest, refs, registry, sample }));
  c.receipt = digest(JSON.stringify([c.content, c.release]));
  v.save.content = c.content;
  v.C3.opening.content = c.content;
  v.C3.openingDigest = digest(JSON.stringify(v.C3.opening));
}
correspondence("PressEditor swap relabelled foil", (v) => {
  v.C1.sample.kind = "foil";
  reissue(v);
});
correspondence("new comparison with a matching local proof", (v) => {
  const s = v.C1.sample;
  s.comparison += "|other";
  s.proof = digest(s.comparison);
  reissue(v);
});
correspondence("rechecked eligibility withdrawn", (v) => {
  v.C1.sample.eligible = false;
  reissue(v);
});
for (const field of ["sense", "form", "massG"] as const)
  correspondence(`different Lexicographer base ${field}`, (v) => {
    v.C2[field]++;
  });
correspondence("changed base material", (v) => {
  v.C2.material = "paper";
});
correspondence("channel change makes incidental contact audible", (v) => {
  v.C2.signals[10].channel = "other material";
  v.C2.attacks.push(11);
});
correspondence("an extra starting Fare surviving through return", (v) => {
  const seat = v.C3.orders[0];
  seat.fares++;
  seat.after++;
  v.C3.verdict.fares[0]++;
});
correspondence("a different origin and landing for Hold", (v) => {
  v.C3.orders[0].origin = v.C3.orders[0].endpoint = "EMa";
});

correspondence("missing second low at tick 145", (v) => {
  const p = v.C4;
  p.signals.splice(1, 1);
  p.attacks.splice(1, 1);
  p.marks.splice(1, 1);
});
correspondence("different owner of a scored strike", (v) => {
  v.C4.event.owner = 6;
});
correspondence("rewritten transfer across the complete causal chain", (v) => {
  const p = v.C4;
  p.event.parents[0].transfer = p.requiredParents[0] = 84;
  for (const s of p.signals) s.contributors[0] = 84;
});
correspondence("an altered pitch", (v) => {
  v.C4.signals[1].pitch = "high";
});
correspondence("missing carried load", (v) => {
  v.C4.deck.attached.pop();
  v.C4.deck.attachments.pop();
});
correspondence("later release and recovery", (v) => {
  const deck = v.C4.deck;
  deck.releaseTick++;
  deck.missedFrame++;
  deck.recoveredAt++;
});
correspondence("altered Motion header", (v) => {
  v.command.command.sequence++;
});
correspondence("different acknowledged frame", (v) => {
  v.snapshot.frame.ack++;
});
correspondence("different Bell trial", (v) => {
  v.bell.take.name = v.bell.result.name = "invented trial";
});
correspondence("unpaid guest admission", (v) => {
  v.C5.requests[1].final = "refused";
  v.C5.requests[1].delta = 0;
});
correspondence("different vote on the quoted route", (v) => {
  v.lock.mark = "Leaf";
});
correspondence("alternate host despite the same registration", (v) => {
  v.save.host = 1;
});
correspondence("different successor branch", (v) => {
  v.save.branch++;
});
correspondence("different pending request throughout all settlements", (v) => {
  for (const r of v.C6.outcomes) r.request++;
});
correspondence("different focus", (v) => {
  v.C6.view.focus = "Review";
});
correspondence("an alternate contingency under a rewritten local survey", (v) => {
  const p = v.C6;
  p.atlas.actions[0].forecast = p.view.forecast = "A guaranteed";
  p.atlasDigest = digest(JSON.stringify(p.atlas));
});
test("re-signing local readings admits request permutation and optional prose without changing the producer facts", async () => {
  const { verifyManifest } = await api();
  const changed = structuredClone(vectors);
  changed.C5.requests.reverse();
  changed.C6.view.optionalProse = true;
  const next = structuredClone(manifest);
  for (const f of next.packets.flatMap((p) => p.fixtures)) {
    const bytes = JSON.stringify(changed[f.name as keyof Witnesses]);
    f.sha256 = digest(bytes);
    f.bytes = Buffer.byteLength(bytes);
  }
  const result = await verifyManifest(
    next,
    { inputs, vectors: changed },
    digest(JSON.stringify(next)),
  );
  assert.deepEqual(
    result,
    members.map(({ id, consumer, value }) => ({ id, consumer, value })),
  );
});

correspondence("different authorizing actor", (v) => {
  v.C4.bindingSeat = v.C4.event.parents[0].actor = 5;
});
correspondence("different warning incident", (v) => {
  v.snapshot.warning.incident = v.snapshot.warning.display.incident = 86;
});
correspondence("different shared landing price", (v) => {
  const l = v.lock;
  l.fare = l.debit = l.reserved = l.balance = 2;
});

correspondence("no top socket", (v) => {
  v.C2.sockets = [];
});
for (const point of [
  [0, -200],
  [450, 200],
  [-450, 200],
  [0, 199],
])
  correspondence(`displaced top socket ${point}`, (v) => {
    v.C2.sockets[0].pointMm = point;
  });
correspondence("unrelated socket has the right location", (v) => {
  v.C2.sockets[0].role = 2;
});
correspondence("same envelope and socket with a short physical hull", (v) => {
  v.C2.hulls[0].boundsMm[1] = -150;
});
for (const field of ["actions", "rig"] as const) {
  correspondence(`missing ${field}`, (v) => {
    v.C2[field] = [];
  });
  correspondence(`unmapped ${field}`, (v) => {
    v.C2[field] = [2];
  });
}
for (const mask of [0, 1, 2, 4, 0x80000000])
  correspondence(`incorrect channel mask ${mask}`, (v) => {
    v.C2.channelMask = mask;
  });
for (const key of ["alias", "noun", "sound", "visible"] as const)
  correspondence(`incorrect base ${key}`, (v) => {
    v.C2.identity[key] += " alternate";
  });
test("retaining the actual top center permits a separate additional socket", async () => {
  const { verifyManifest } = await api();
  const changed = structuredClone(vectors);
  changed.C2.sockets.unshift({ pointMm: [-600, 0], role: 2 });
  const next = structuredClone(manifest);
  const f = next.packets.flatMap((p) => p.fixtures).find((row) => row.name === "C2");
  assert(f);
  const bytes = JSON.stringify(changed.C2);
  f.bytes = Buffer.byteLength(bytes);
  f.sha256 = digest(bytes);
  const readings = await verifyManifest(
    next,
    { inputs, vectors: changed },
    digest(JSON.stringify(next)),
  );
  assert.deepEqual(
    readings,
    members.map(({ id, consumer, value }) => ({ id, consumer, value })),
  );
});
