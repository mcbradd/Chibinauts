import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, digest, hostile, sample, source, vectors } from "./oracle.ts";

boundary(
  "C1",
  (p) => {
    p.sample.proof = p.sample.grant.original;
  },
  (p) => {
    assert.equal(p.sample.grant.id, 10001);
    assert.equal(
      p.sample.grant.original,
      "1376f9a98683a03a14f967d3a27bf343bb690149482944b7ab34ee7007825123",
    );
    assert.equal(p.sample.proof, digest(p.sample.comparison), "replacement requires its own proof");
    assert.equal(
      p.sample.proof,
      "2b238d41cf7a549bf503c6a5e4f089c19ee7f6d74ba638ffbe01455012700e00",
    );
    assert.equal(
      p.fileManifest,
      "30a522c79da03112d1008041ec99a596b3a83c42d05a6c0bd7d8ad1b3a652f4a",
    );
  },
  "comparison",
);

hostile("C1", [
  [
    "a changed comparison under the original slug",
    "comparison",
    (p) => {
      p.sample.comparison += "!";
    },
  ],
  [
    "a changed page",
    "integrity",
    (p) => {
      p.pages[0].text += " ";
    },
  ],
  [
    "a forged page hash",
    "integrity",
    (p) => {
      p.pages[0].sha256 = p.pages[1].sha256;
    },
  ],
  [
    "a missing page",
    "release",
    (p) => {
      p.pages.pop();
    },
  ],
  [
    "an omitted credit",
    "release",
    (p) => {
      p.credit.terms = " ";
    },
  ],
  [
    "receipt reused on a different build",
    "integrity",
    (p) => {
      p.release.build = "12.1";
    },
  ],
  [
    "a malformed revision",
    "release",
    (p) => {
      p.release.sha = "abcdef0";
    },
  ],
  [
    "a normalized impossible date",
    "release",
    (p) => {
      p.release.time = "2026-02-30T00:00:00.000Z";
    },
  ],
  [
    "a Classic room",
    "version",
    (p) => {
      p.release.room = "gtfm-party-v1-";
    },
  ],
  [
    "a different save namespace",
    "version",
    (p) => {
      p.release.save = "classic";
    },
  ],
  [
    "a different protocol",
    "version",
    (p) => {
      p.release.protocol = "edition-v2";
    },
  ],
  [
    "a retired reference",
    "registry",
    (p) => {
      p.refs.sense = 35;
    },
  ],
  [
    "a retired alias target",
    "registry",
    (p) => {
      p.registry.aliases[0].sense = 35;
    },
  ],
  [
    "reordered wire IDs",
    "registry",
    (p) => {
      p.registry.entries.reverse();
    },
  ],
  [
    "a reused namespace ID",
    "registry",
    (p) => {
      p.registry.entries[6].id = 17;
    },
  ],
  [
    "an overflow without assignment",
    "registry",
    (p) => {
      p.registry.blocks[0].overflow = [];
    },
  ],
  [
    "an invalid direction bit",
    "range",
    (p) => {
      p.refs.direction = 2;
    },
  ],
  [
    "signed seed underflow",
    "range",
    (p) => {
      p.seed = -1;
    },
  ],
  [
    "draw cursor overflow",
    "range",
    (p) => {
      p.streams.behavior = 4294967296;
    },
  ],
  ...(["sense", "operation", "lane", "part", "form"] as const).map(
    (key) =>
      [
        `${key} overflow`,
        "range",
        (p: typeof vectors.C1) => {
          p.refs[key] = key === "part" || key === "form" ? 4294967296 : 65536;
        },
      ] as [string, string, (p: typeof vectors.C1) => void],
  ),
]);

test("all registry namespaces keep their own positive counters across replacement and retirement", async () => {
  const { appendId, retireId, resolveId, checkRegistry } = await api();
  const initial = sample("C1").registry;
  const namespaces = [
    "family",
    "sense",
    "operation",
    "parameter",
    "form",
    "part",
    "socket",
    "rig",
    "action",
    "cue",
    "cause",
    "board",
    "district",
    "site",
    "lane",
    "receiver",
    "gauge",
    "supply",
    "world",
    "plate",
    "encounter",
    "commission",
    "brief",
    "card",
    "effect",
  ];
  for (const space of namespaces) {
    const existing = initial.entries.find((row) => row.space === space && !row.retired);
    if (existing) {
      assert.equal(resolveId(initial, space, existing.key), existing.id);
      continue;
    }
    const added = appendId(initial, { space, id: 1, key: "trial", owner: 1, retired: false });
    assert.equal(resolveId(added, space, "trial"), 1);
    assert.throws(() => resolveId(initial, space, "trial"), { code: "registry" });
  }
  assert.equal(resolveId(initial, "sense", "crane-bird"), 2048);
  const next = appendId(initial, {
    space: "part",
    id: 70001,
    key: "clasp",
    owner: 1,
    retired: false,
  });
  assert.equal(resolveId(next, "part", "clasp"), 70001);
  const retired = retireId(next, "part", 70001);
  assert.throws(() => resolveId(retired, "part", "clasp"), { code: "registry" });
  assert.throws(
    () => appendId(retired, { space: "part", id: 70001, key: "reused", owner: 1, retired: false }),
    { code: "registry" },
  );
  assert.throws(
    () =>
      appendId(initial, { space: "part", id: 69999, key: "backfill", owner: 1, retired: false }),
    { code: "registry" },
  );
  for (const row of [
    { space: "sense", id: 0 },
    { space: "sense", id: 65536 },
    { space: "form", id: 4294967296 },
  ]) {
    assert.throws(() => appendId(initial, { ...row, key: "overflow", owner: 1, retired: false }), {
      code: "range",
    });
  }
  assert.deepEqual(initial, vectors.C1.registry);
  checkRegistry(initial, next);
  checkRegistry(next, retired);
  assert.throws(() => checkRegistry(retired, next), { code: "registry" });
  const reversal = structuredClone(initial);
  reversal.entries.reverse();
  assert.deepEqual(checkRegistry(initial, reversal), initial);
  const rebound = structuredClone(initial);
  rebound.entries[5].key = "new-sense";
  assert.throws(() => checkRegistry(initial, rebound), { code: "registry" });
});

test("content ignores clocks, while version and proof receipts remain bound to trusted inputs", async () => {
  const { verifyRelease, validatePacket } = await api();
  const p = sample("C1");
  const trust = {
    release: p.release,
    content: p.content,
    receipt: p.receipt,
    grant: p.sample.grant,
  };
  await verifyRelease(p, trust);
  for (const key of Object.keys(p.release)) {
    const substituted = { ...trust, release: { ...trust.release, [key]: "other" } };
    await assert.rejects(verifyRelease(p, substituted), { code: "release" });
  }
  const later = sample("C1");
  later.release.time = "2026-12-20T00:00:00.000Z";
  later.receipt = digest(JSON.stringify([p.content, later.release]));
  assert.deepEqual(await validatePacket(later), later);
  assert.equal(later.content, p.content);
  await assert.rejects(verifyRelease(later, trust), { code: "release" });
  // An internally consistent sample may still try to replace a prior grant.
  const changed = sample("C1");
  changed.sample.grant.id++;
  const { credit, fileManifest, refs, registry, sample: comparison } = changed;
  changed.content = digest(
    JSON.stringify({ credit, fileManifest, refs, registry, sample: comparison }),
  );
  changed.receipt = digest(JSON.stringify([changed.content, changed.release]));
  assert.deepEqual(await validatePacket(changed), changed);
  await assert.rejects(
    verifyRelease(changed, { ...trust, content: changed.content, receipt: changed.receipt }),
    { code: "comparison" },
  );
  assert.deepEqual(trust.grant, vectors.C1.sample.grant);
});

test("consumer reads six repeatable high words and no extra gameplay draw on preview", async () => {
  const { drawWord } = await api();
  const { seed, streams } = sample("C1");
  const domains = ["atlas", "behavior", "bots", "decoration", "relationships", "terrain"] as const;
  const proof = source("A2.C1.Integrator").expected;
  for (const domain of domains)
    assert.deepEqual(
      await Promise.all([0, 1].map((i) => drawWord(seed, domain, i))),
      proof.draws[domain],
    );
  assert.deepEqual(
    await Promise.all(domains.map((name) => drawWord(seed, name, streams[name]))),
    [450735009, 2136177549, 402905620, 3387377475, 2776774596, 3525407703],
  );
  await assert.rejects(drawWord(seed, "cosmetic", 0), { code: "shape" });
  await assert.rejects(drawWord(seed, "terrain", 4294967296), { code: "range" });
});

test("new packages can use a separate block without stealing a prior or overflow sense", async () => {
  const { checkRegistry, resolveId } = await api();
  const a = sample("C1").registry;
  const b = structuredClone(a);
  b.blocks.push({ owner: 2, first: 2049, overflow: [65000] });
  b.entries.push({ space: "sense", id: 2049, key: "swift", owner: 2, retired: false });
  b.entries.push({ space: "sense", id: 65000, key: "bittern", owner: 2, retired: false });
  const c = checkRegistry(a, b);
  assert.equal(resolveId(c, "sense", "swift"), 2049);
  assert.equal(resolveId(c, "sense", "bittern"), 65000);
  for (const alter of [
    (r: typeof b) => {
      r.blocks[1].first = 1;
    },
    (r: typeof b) => {
      r.blocks[1].overflow.push(65535);
    },
    (r: typeof b) => {
      r.blocks[1].overflow.push(2048);
    },
    (r: typeof b) => {
      r.entries[r.entries.length - 1].id = 4097;
    },
    (r: typeof b) => {
      r.aliases[0].sense = 2049;
    },
    (r: typeof b) => {
      r.entries.splice(6, 1);
    },
  ]) {
    const broken = structuredClone(b);
    alter(broken);
    assert.throws(() => checkRegistry(a, broken), { code: "registry" });
  }
});

test("retiring an aliased sense atomically withdraws every spelling and preserves both tombstones", async () => {
  const { checkRegistry, retireId, resolveId } = await api();
  const registry = sample("C1").registry;
  const active = checkRegistry(registry, {
    ...registry,
    aliases: [...registry.aliases, { name: "marsh-bird", sense: 2048 }],
  });
  assert.equal(resolveId(active, "sense", "marsh-bird"), 2048);
  const removed = { ...active, aliases: [] };
  assert.throws(() => checkRegistry(active, removed), { code: "registry" });
  const retirement = {
    ...removed,
    entries: active.entries.map((e) =>
      e.space === "sense" && e.id === 2048 ? { ...e, retired: true } : e,
    ),
  };
  const expected = { ...retirement, withdrawn: active.aliases };
  const result = retireId(active, "sense", 2048);
  assert.deepEqual(result, expected);
  assert.deepEqual(checkRegistry(active, retirement), expected);
  assert.deepEqual(checkRegistry(active, result), expected);
  assert.equal(resolveId(result, "sense", "reed"), 17);
  for (const key of ["heron", "crane-bird", "marsh-bird"]) {
    assert.throws(() => resolveId(result, "sense", key), { code: "registry" });
    const revived = { ...result, aliases: [{ name: key, sense: 17 }] };
    assert.throws(() => checkRegistry(result, revived), { code: "registry" });
  }
  assert.throws(() => checkRegistry(result, { ...result, withdrawn: [] }), { code: "registry" });
  assert.throws(() => checkRegistry(result, active), { code: "registry" });
  assert.equal(resolveId(active, "sense", "crane-bird"), 2048);
});
