import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, digest, hostile, sample, source } from "./oracle.ts";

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
    const record = { packet: "C4.v1", kind: "bell", take, result: m.expected.bell.trials[i] };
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
