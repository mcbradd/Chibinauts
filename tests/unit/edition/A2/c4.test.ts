import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, control, digest, hostile, sample, source } from "./oracle.ts";

boundary(
  "C4",
  (p) => {
    p.event.parents.pop();
  },
  (p) => {
    assert.deepEqual(
      p.event.parents.map((t) => [t.transfer, t.actor]),
      [
        [81, 6],
        [82, 4],
      ],
      "an owner alone cannot prove the missing wake",
    );
    assert.deepEqual([p.event.owner, p.event.actor], [3, 4]);
    assert.deepEqual(p.retry, p.receipt);
    assert.deepEqual(
      p.signals.map((s) => s.onset),
      [140, 145, 151, 158],
    );
    assert.deepEqual(
      p.deck.attachments.map((a) => a.tick),
      [120, 120, 120, 120],
    );
  },
  "cause",
);

boundary(
  "snapshot",
  (p) => {
    p.warning.visible[1] = 300;
  },
  (p) => {
    assert.equal(p.warning.visible[1], 301, "steering through D+1 requires the warning");
    assert.deepEqual(
      p.warning.closure.map((c) => c.tick),
      [300, 301],
    );
    assert.equal(p.ledger.delta, 3);
  },
  "safety",
);

boundary(
  "command",
  (p) => {
    p.command.intent.edges.push(p.command.intent.edges[0]);
  },
  (p) => {
    assert.deepEqual(
      p.command.intent.edges,
      [{ id: 1, action: "Jump", pressed: true }],
      "a numbered edge executes once",
    );
  },
  "command",
);

boundary(
  "bell",
  (p) => {
    Object.assign(p.take, { wake: 195 });
  },
  (p) => {
    assert.equal(p.result.mastery, true);
    assert.equal(p.result.difference, 15);
    assert.equal(p.take.wake, null, "a wake on the resolving high cancels mastery");
  },
  "bell",
);

hostile("command", [
  [
    "axis underflow",
    "range",
    (p) => {
      p.command.intent.x = -128;
    },
  ],
  [
    "axis overflow",
    "range",
    (p) => {
      p.command.intent.y = 128;
    },
  ],
  [
    "an unlisted intent",
    "shape",
    (p) => {
      p.command.intent.kind = "grant";
    },
  ],
  ["caller chooses seat", "shape", (p) => Object.assign(p.command, { seat: 1 })],
  [
    "phase deadline",
    "range",
    (p) => {
      p.command.intendedTick = 2400;
    },
  ],
]);

hostile("C4", [
  [
    "generation recycled under aim",
    "receipt",
    (p) => {
      p.current.ref.generation++;
    },
  ],
  [
    "target revision changed",
    "receipt",
    (p) => {
      p.current.revision++;
    },
  ],
  [
    "retry reinterprets payment",
    "receipt",
    (p) => {
      p.retry.delta = -2;
    },
  ],
  [
    "credited creator in place of operator",
    "cause",
    (p) => {
      p.event.actor = 3;
    },
  ],
  [
    "unknown parent",
    "cause",
    (p) => {
      p.event.parents[0].transfer = 900;
    },
  ],
  [
    "cross-contest credit",
    "cause",
    (p) => {
      p.event.id.contest = 2;
    },
  ],
  [
    "amendment removes attribution",
    "cause",
    (p) => {
      p.signals[0].contributors.shift();
    },
  ],
  [
    "second score at five ticks muted",
    "signal",
    (p) => {
      p.attacks.splice(1, 1);
    },
  ],
  [
    "100 ms of support drift",
    "support",
    (p) => {
      p.deck.attachments[2].tick -= 6;
    },
  ],
  [
    "stale load generation",
    "support",
    (p) => {
      p.deck.attachments[3].generation--;
    },
  ],
  [
    "split transform",
    "support",
    (p) => {
      p.deck.attachments[0].worldMm[0]++;
    },
  ],
  [
    "grip survives missed release",
    "support",
    (p) => {
      p.deck.stillAttached = true;
    },
  ],
]);

hostile("snapshot", [
  [
    "duplicate frame seat",
    "ledger",
    (p) => {
      p.frame.bindings[1][0] = 1;
    },
  ],
  [
    "missing outcome",
    "ledger",
    (p) => {
      p.ledger.outcomes.pop();
    },
  ],
  [
    "stale score after missed rival",
    "ledger",
    (p) => {
      p.ledger.outcomes[3] = 0;
    },
  ],
  [
    "duplicated ledger observation",
    "ledger",
    (p) => {
      p.ledger.observed.push(p.ledger.observed[0]);
    },
  ],
  [
    "unconfirmed warning",
    "safety",
    (p) => {
      p.warning.displayed = false;
    },
  ],
  [
    "obscured warning",
    "safety",
    (p) => {
      p.warning.unobscured = false;
    },
  ],
  [
    "display on a different revision",
    "safety",
    (p) => {
      p.warning.display.revision++;
    },
  ],
  [
    "joint response impossible",
    "safety",
    (p) => {
      p.warning.joint = false;
    },
  ],
  ["display revocation ties steering", "safety", (p) => Object.assign(p.warning, { lossAt: 301 })],
  [
    "stale deck revision",
    "safety",
    (p) => {
      p.warning.support[2]++;
    },
  ],
  [
    "an occupied Jump hides a steering gap",
    "safety",
    (p) => {
      p.warning.closure[1].proved = false;
    },
  ],
  [
    "loss of ordered high water",
    "safety",
    (p) => {
      p.warning.closure[1].highWater = 103;
    },
  ],
  [
    "untimely ingress at exclusive cutoff",
    "safety",
    (p) => {
      p.warning.closure[1].ingress = 314;
    },
  ],
  [
    "release moved to later tick",
    "safety",
    (p) => {
      p.warning.closure[1].cutoff = 315;
    },
  ],
  [
    "force before revalidation",
    "safety",
    (p) => {
      p.warning.revalidatedAt = 313;
    },
  ],
  [
    "CPU hands back without sync",
    "safety",
    (p) => {
      p.warning.actor = "CPU";
      p.warning.synced = false;
    },
  ],
  [
    "return before end of incident",
    "safety",
    (p) => {
      p.warning.handbackAt = 313;
    },
  ],
]);

test("a correction retains the actual generation and spends nothing", async () => {
  const { validatePacket } = await api();
  const v = sample("C4");
  v.current.ref.generation++;
  const refused = source("A2.C4.Session").expected.reused;
  const corrected = { ...v, receipt: refused, retry: refused };
  assert.deepEqual(await validatePacket(corrected), corrected);
  await assert.rejects(validatePacket({ ...corrected, retry: { ...refused, delta: -1 } }), {
    code: "receipt",
  });
  const w = sample("snapshot");
  w.warning.closure[1].proved = false;
  w.warning.interrupted = true;
  w.warning.force = false;
  assert.deepEqual(await validatePacket(w), w);
});

test("tagged intents preserve their own data, and no intent can impersonate a different variant", async () => {
  const { encodePacket, decodePacket } = await api();
  const v = sample("command");
  const target = { contest: 1, slot: 2, generation: 7 };
  const pose = { x: -2147483648, y: 2147483647, turn: 65535 };
  const intents = [
    { kind: "handle", target, socket: 2, verb: "pull" },
    { kind: "stamp", action: "print", request: 4, sense: 7, operations: [[11, 1]], pose },
    {
      kind: "stamp",
      action: "join",
      request: 5,
      from: target,
      to: { ...target, slot: 3 },
      fromSocket: 2,
      toSocket: 3,
      fromRevision: 4,
      toRevision: 9,
    },
    { kind: "settings", rounds: 2, board: 1 },
    { kind: "lock", request: 12, revision: 3, quoteDigest: "a".repeat(64) },
    ...["proof", "back", "undo", "go", "return", "release", "resume", "rematch"].map((kind) => ({
      kind,
    })),
  ];
  for (const intent of intents) {
    const phase =
      intent.kind === "lock"
        ? "Orders"
        : intent.kind === "settings"
          ? "Lobby"
          : ["proof", "undo", "back", "go"].includes(intent.kind)
            ? "Make"
            : "Run";
    const value = { ...v, command: { ...v.command, phase, intent } };
    assert.deepEqual(await decodePacket(await encodePacket(value)), value);
    await assert.rejects(
      encodePacket({ ...v, command: { ...value.command, intent: { ...intent, price: 0 } } }),
      { code: "shape" },
    );
  }
  await assert.rejects(
    encodePacket({
      ...v,
      command: { ...v.command, intent: { ...intents[1], pose: { ...pose, turn: 65536 } } },
    }),
    { code: "range" },
  );
});

test("all 24 Three Shells trials survive delivery permutations, dual lows and masking", async () => {
  const { validatePacket } = await api();
  const m = source("A2.C4.Mission");
  const takes: Array<ReturnType<typeof sample<"bell">>["take"]> = m.input.bell.trials;
  assert.equal(takes.length, 24);
  assert.equal(
    digest(JSON.stringify(takes)),
    "4a3872626de6f811882d64d929ec2b7a9e25ee775eb791262c2675f2279cb224",
  );
  for (const [i, take] of takes.entries()) {
    const record = {
      packet: "C4.v1",
      evidence: 4,
      kind: "bell",
      take,
      result: m.expected.bell.trials[i],
    };
    assert.deepEqual(await validatePacket(record), record);
    const reordered = structuredClone(record);
    reordered.take.delivery.reverse();
    for (const s of reordered.take.sources) {
      s.ordinal = 200 - s.ordinal;
      s.emitter = 200 - s.emitter;
    }
    assert.deepEqual(await validatePacket(reordered), reordered);
    await assert.rejects(
      validatePacket({ ...record, result: { ...record.result, mastery: !record.result.mastery } }),
      { code: "bell" },
    );
  }
});
hostile("bell", [
  [
    "one signal ID for two impacts",
    "bell",
    (p) => {
      p.take.sources[1].signal = p.take.sources[0].signal;
    },
  ],
  [
    "lost source",
    "bell",
    (p) => {
      p.take.delivery.shift();
    },
  ],
  [
    "missing permanent mark",
    "bell",
    (p) => {
      p.result.marks.pop();
    },
  ],
  [
    "false onset",
    "bell",
    (p) => {
      p.take.sources[0].onset++;
    },
  ],
  [
    "reordered attacks",
    "bell",
    (p) => {
      p.result.attacks.reverse();
    },
  ],
  [
    "damping leaves received strength unchanged",
    "bell",
    (p) => {
      p.take.sources[0].damping++;
    },
  ],
]);

test("a known free steering slot is distinct from both a skipped frame and an occupied Jump", async () => {
  const { validatePacket } = await api();
  const v = sample("snapshot");
  const w = v.warning;
  w.closure[1].occupied = false;
  w.actor = "CPU";
  w.interrupted = true;
  assert.deepEqual(await validatePacket(v), v);
  const wrong = structuredClone(v);
  wrong.warning.closure[0].occupied = false;
  wrong.warning.closure[0].proved = false;
  await assert.rejects(validatePacket(wrong), { code: "safety" });
  w.resumed = false;
  await assert.rejects(validatePacket(v), { code: "safety" });
});

test("an unowned resident can be amended but lost operator attribution cannot prove a score", async () => {
  const { validatePacket } = await api();
  const p = sample("C4");
  const resident = { ...p, event: { ...p.event, owner: null } };
  assert.deepEqual(await validatePacket(resident), resident);
  const unknown = { ...resident, event: { ...resident.event, actor: null, operatorAction: null } };
  await assert.rejects(validatePacket(unknown), { code: "cause" });
});

hostile("C4", [
  [
    "a Lobby stamp in a paid transfer",
    "command",
    (p) => {
      p.command.phase = "Lobby";
    },
  ],
  [
    "an Orders stamp in a paid transfer",
    "command",
    (p) => {
      p.command.phase = "Orders";
    },
  ],
]);
test("correction requires the same contest and slot, with no generation or revision regression", async () => {
  const { validatePacket } = await api();
  const item = sample("C4");
  const refused = source("A2.C4.Session").expected.reused;
  const corrected = { ...item, receipt: refused, retry: refused };
  for (const ref of [{ generation: 2 }, { contest: 2 }, { slot: 9 }]) {
    await assert.rejects(
      validatePacket({
        ...corrected,
        current: { ...item.current, ref: { ...item.current.ref, ...ref } },
      }),
      { code: "receipt" },
    );
  }
  await assert.rejects(
    validatePacket({ ...corrected, current: { ...item.current, revision: 4 } }),
    { code: "receipt" },
  );
  item.current.revision++;
  assert.deepEqual(await validatePacket(corrected), corrected);
});
test("two physical lows may share one tick, one contact cannot acquire a second identity", async () => {
  const { validatePacket } = await api();
  const pair = source("A2.C4.Mission");
  const v = {
    ...sample("bell"),
    take: pair.input.bell.trials[5],
    result: pair.expected.bell.trials[5],
  };
  const [first, second] = v.take.sources;
  assert.deepEqual(v.take.score, [
    [120, "L"],
    [120, "L"],
    [121, "M"],
  ]);
  assert.deepEqual(await validatePacket(v), v);
  v.take.sources[1] = { ...first, id: second.id, signal: second.signal };
  await assert.rejects(validatePacket(v), { code: "bell" });
  v.take.sources[1] = second;
  assert.deepEqual(await validatePacket(v), v);
});
hostile("snapshot", [
  [
    "a pulse after force and handback",
    "safety",
    (p) => {
      p.warning.pulses[1][0] = 315;
    },
  ],
  [
    "an ingress before its sampled tick",
    "safety",
    (p) => {
      p.warning.closure[1].ingress = 299;
    },
  ],
  [
    "a display from another incident",
    "safety",
    (p) => {
      p.warning.display.incident++;
    },
  ],
  [
    "a display with a prior generation",
    "safety",
    (p) => {
      p.warning.display.generation--;
    },
  ],
  [
    "a display for the wrong controller",
    "safety",
    (p) => {
      p.warning.display.control++;
    },
  ],
  [
    "an obsolete display input revision",
    "safety",
    (p) => {
      p.warning.display.inputRevision--;
    },
  ],
  [
    "an obsolete closure input revision",
    "safety",
    (p) => {
      p.warning.closure[1].inputRevision--;
    },
  ],
  [
    "another controller's close",
    "safety",
    (p) => {
      p.warning.closure[0].control++;
    },
  ],
  [
    "warning displayed against a different support",
    "safety",
    (p) => {
      p.warning.display.support[2]++;
    },
  ],
  [
    "force despite a changed lead",
    "safety",
    (p) => {
      p.warning.lead++;
    },
  ],
]);
function safetyProjection() {
  const p = sample("snapshot");
  const { input: s } = source("A2.C4.Safety");
  const w = p.warning;
  w.seat = s.seat;
  p.frame.bindings[w.seat - 1][1] = s.binding;
  p.frame.tick = 95;
  w.generation = s.binding;
  w.incident = s.incident;
  w.inputRevision = s.inputRevision;
  w.revision = s.warning;
  w.coverage = s.coverage;
  w.direction = s.controls[1].toLowerCase();
  w.pulses = s.pulses.map((x: { warningAt: number; id: number }) => [x.warningAt, x.id]);
  w.F = s.force;
  w.lead = s.lead;
  w.D = w.F - w.lead;
  w.last = s.decisions[1].at;
  w.visible = [s.display.from, s.display.through];
  w.support = [s.deck.contest, s.deck.slot, s.deck.generation];
  p.frame.supports = [w.support.slice()];
  p.frame.poses = [[s.deck.slot, s.deck.generation, 2048, 1024]];
  w.display = {
    ...w.display,
    incident: s.display.incident,
    seat: s.display.seat,
    revision: s.display.warning,
    coverage: s.display.coverage,
    inputRevision: s.display.inputRevision,
    generation: s.display.binding,
    at: s.display.from,
    allowance: s.display.allowance,
    support: w.support.slice(),
  };
  w.closure = w.closure.map((e, i) => ({
    ...e,
    generation: s.binding,
    inputRevision: s.inputRevision,
    direction: i ? w.direction : "none",
    tick: s.decisions[i].at,
    ingress: s.decisions[i].received,
    cutoff: s.decisions[i].at + 13,
    highWater: s.decisions[i].through,
  }));
  w.revalidatedAt = s.recheck.at;
  w.incidentEnd = s.recheck.noActionImpact;
  w.handbackAt = w.incidentEnd + 1;
  return p;
}
control(
  "revision 2 Safety",
  safetyProjection(),
  (p) => {
    p.warning.display.allowance = 21;
  },
  (p) => {
    const w = p.warning;
    assert.equal(w.pulses[1][0] + 60, w.D);
    assert.equal(w.F, w.D + w.lead);
    assert(
      w.display.at + 30 + w.display.allowance <= w.D,
      "usable time is measured from confirmed display",
    );
    assert.equal(w.closure[1].direction, "right");
  },
);
test("warning lead uses the last pulse, display needs thirty usable ticks plus allowance", async () => {
  const { validatePacket } = await api();
  const p = safetyProjection();
  const w = p.warning;
  assert.deepEqual(
    [w.pulses[1][0], w.display.at, w.display.allowance, w.D, w.last, w.F],
    [100, 110, 12, 160, 161, 172],
  );
  assert.deepEqual(await validatePacket(p), p);
  w.display.at = w.visible[0] = 118;
  assert.deepEqual(await validatePacket(p), p);
  w.display.at = w.visible[0] = 119;
  await assert.rejects(validatePacket(p), { code: "safety" });
  w.display.at = w.visible[0] = 110;
  w.pulses[1][0]++;
  await assert.rejects(validatePacket(p), { code: "safety" });
});
test("the support reference names a contest, slot and generation independently of seat", async () => {
  const { validatePacket } = await api();
  const p = sample("snapshot");
  p.warning.support[0] = p.warning.display.support[0] = p.frame.supports[0][0] = 17;
  for (const event of p.ledger.observed) event[2] = 17;
  assert.deepEqual(await validatePacket(p), p);
});

function joinStamp() {
  const v = sample("command");
  const from = { ref: { contest: 1, slot: 2, generation: 7 }, socket: 2, revision: 4 };
  const to = { ref: { contest: 1, slot: 3, generation: 7 }, socket: 3, revision: 9 };
  const intent = {
    kind: "stamp",
    action: "join",
    request: 5,
    from: from.ref,
    to: to.ref,
    fromSocket: from.socket,
    toSocket: to.socket,
    fromRevision: from.revision,
    toRevision: to.revision,
  };
  return {
    packet: { ...v, command: { ...v.command, intent } },
    targets: structuredClone({ from, to }),
  };
}
control(
  "Join revision pair",
  joinStamp(),
  (v) => {
    v.packet.command.intent.toRevision++;
  },
  (v) => {
    const { fromRevision, toRevision } = v.packet.command.intent;
    assert.deepEqual([fromRevision, toRevision], [v.targets.from.revision, v.targets.to.revision]);
  },
);
test("the old unversioned Join is hostile even if slots, generations and sockets still match", async () => {
  const { encodePacket } = await api();
  const { packet } = joinStamp();
  const { fromRevision, toRevision, ...old } = packet.command.intent;
  for (const intent of [old, { ...old, fromRevision }, { ...old, toRevision }]) {
    await assert.rejects(encodePacket({ ...packet, command: { ...packet.command, intent } }), {
      code: "shape",
    });
  }
});
test("Join binds two distinct current endpoints and their independent revisions", async () => {
  const { encodePacket, decodePacket, verifyJoin } = await api();
  const { packet, targets } = joinStamp();
  const raw = await encodePacket(packet);
  assert.deepEqual(await verifyJoin(await decodePacket(raw), targets), packet);
  for (const side of ["from", "to"] as const) {
    const field = side === "from" ? "fromRevision" : "toRevision";
    for (const bad of [0, 2 ** 32]) {
      const v = structuredClone(packet);
      v.command.intent[field] = bad;
      await assert.rejects(encodePacket(v), { code: "range" });
    }
    for (const n of [1, 0xffffffff, targets[side].revision + 1]) {
      const v = structuredClone(packet);
      v.command.intent[field] = n;
      const updated = structuredClone(targets);
      updated[side].revision = n;
      const bytes = await encodePacket(v);
      assert.notDeepEqual(bytes, raw);
      assert.deepEqual(await decodePacket(bytes), v);
      await assert.rejects(verifyJoin(packet, updated), { code: "receipt" });
      await assert.rejects(verifyJoin(v, targets), { code: "receipt" });
      assert.deepEqual(await verifyJoin(v, updated), v);
    }
    for (const key of ["generation", "slot", "contest", "socket"] as const) {
      const stale = structuredClone(targets);
      if (key === "socket") stale[side].socket++;
      else stale[side].ref[key]++;
      await assert.rejects(verifyJoin(packet, stale), { code: "receipt" });
    }
  }
  assert.deepEqual(await verifyJoin(packet, targets), packet);
});
test("concurrent receiver and emitter cannot read two live generations for one slot", async () => {
  const { encodePacket, decodePacket, migratePacket } = await api();
  const p = sample("C4");
  for (const slot of [9, 10, 8, 9]) {
    p.event.receiver.slot = slot;
    for (const s of p.signals) s.receiver.slot = slot;
    const bytes = Buffer.from(JSON.stringify(p));
    if (slot === p.event.emitter.entity.slot) {
      assert.notEqual(p.event.receiver.generation, p.event.emitter.entity.generation);
      await assert.rejects(encodePacket(p), { code: "cause" });
      await assert.rejects(decodePacket(bytes), { code: "cause" });
      await assert.rejects(migratePacket(p, p.packet), { code: "cause" });
    } else assert.deepEqual(await decodePacket(await encodePacket(p)), p);
  }
});

function deckAt(slot: number, generation: number, tick: number) {
  const p = sample("C4");
  const d = p.deck;
  const offset = tick - d.sampleTick;
  d.ref.slot = slot;
  d.ref.generation = generation;
  for (const key of [
    "predictedAt",
    "acquiredAt",
    "sampleTick",
    "missedFrame",
    "releaseTick",
    "recoveredAt",
  ] as const)
    d[key] += offset;
  for (const a of d.attachments) {
    a.generation = generation;
    a.tick = tick;
  }
  return p;
}
control(
  "receipt and occupied support",
  deckAt(8, 3, 134),
  (p) => {
    p.deck.ref.generation--;
    for (const a of p.deck.attachments) a.generation--;
  },
  (p) => {
    assert.equal(p.receipt.tick, p.deck.sampleTick);
    assert.deepEqual(p.current.ref, p.deck.ref);
    assert.deepEqual(p.receipt.affected[0].ref, p.deck.ref);
  },
);
test("every authoritative sample agrees with simultaneous occupants and earlier generations", async () => {
  const { validatePacket, encodePacket, decodePacket, migratePacket } = await api();
  // Independent interval oracle for this paid history. Generation 3 in
  // slot 8 is observed from 134 through 158, and generation 1 in slot
  // 9 from 140 through 158. A higher generation can first appear after
  // the last observed contact, a lower one must end before the first.
  const histories = [
    { slot: 8, live: 3, first: 134 },
    { slot: 9, live: 1, first: 140 },
    { slot: 27, live: null, first: 0 },
  ];
  for (const { slot, live, first } of histories) {
    for (const generation of [1, 2, 3, 4]) {
      for (const tick of [
        120, 129, 133, 134, 135, 138, 139, 140, 144, 145, 149, 151, 155, 158, 159, 162, 163, 166,
      ]) {
        const p = deckAt(slot, generation, tick);
        const description = `slot ${slot} g${generation} at ${tick}`;
        const legal =
          live === null ||
          generation === live ||
          (generation < live ? tick < first : tick - 4 > 158);
        const bytes = Buffer.from(JSON.stringify(p));
        if (legal) {
          assert.deepEqual(await validatePacket(p), p, description);
          assert.deepEqual(Buffer.from(await encodePacket(p)), bytes, description);
          assert.deepEqual(await decodePacket(bytes), p, description);
          assert.deepEqual(await migratePacket(p, p.packet), p, description);
        } else {
          for (const check of [
            () => validatePacket(p),
            () => encodePacket(p),
            () => decodePacket(bytes),
            () => migratePacket(p, p.packet),
          ]) {
            await assert.rejects(check(), { code: "cause" }, description);
          }
        }
      }
    }
  }
});
test("prediction, detached playback and historical credit do not extend a live generation", async () => {
  const { validatePacket } = await api();
  const p = deckAt(8, 4, 163);
  // Prediction overlaps a low, acquisition is strictly after it. The
  // two-tick tail of the low still plays while generation 4 is live.
  assert.equal(p.deck.predictedAt, p.signals[3].onset);
  assert(p.deck.acquiredAt < p.signals[3].end);
  assert.deepEqual(await validatePacket(p), p);
  p.signals[3].onset++;
  await assert.rejects(validatePacket(p), { code: "cause" });
  // The same target was already recycled at the refused request's tick.
  const q = deckAt(8, 4, 134);
  q.current.ref.generation = 4;
  q.current.revision = 1;
  q.receipt = q.retry = source("A2.C4.Session").expected.reused;
  assert.deepEqual(await validatePacket(q), q);
  q.deck.ref.generation = 3;
  for (const a of q.deck.attachments) a.generation = 3;
  await assert.rejects(validatePacket(q), { code: "cause" });
});
test("a Run Amend reserves one stamp or spends one, with at most three left per seat", async () => {
  const { validatePacket } = await api();
  const v = sample("C4");
  const reserved = { ...v.receipt, state: "reserved", reservation: 1, delta: 0, affected: [] };
  const p = { ...v, receipt: reserved, retry: structuredClone(reserved) };
  assert.deepEqual(await validatePacket(p), p);
  for (const n of [0, 2, 3, 0xffffffff]) {
    p.receipt.reservation = p.retry.reservation = n;
    await assert.rejects(validatePacket(p), { code: "receipt" });
  }
  const s = sample("snapshot");
  for (const seat of [0, 1, 2, 3, 4, 5]) {
    for (const n of [0, 3, 4, 0xffffffff]) {
      s.frame.budgets[seat] = n;
      if (n <= 3) assert.deepEqual(await validatePacket(s), s);
      else await assert.rejects(validatePacket(s), { code: "range" });
    }
    s.frame.budgets[seat] = 3;
  }
});
