import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, control, hostile, sample, source } from "./oracle.ts";

const consumers = ["Index", "Workshop", "presentation", "rules"] as const;
boundary(
  "C2",
  (p) => {
    p.views.Workshop.splice(1, 1);
  },
  (p) => {
    for (const view of consumers)
      assert.deepEqual(p.views[view], [11, 12, 13, 14], `${view} must show all four operations`);
    assert.deepEqual(
      p.signals.slice(0, 6).map((s) => [s.emitter, s.onset]),
      [
        [21, 120],
        [22, 120],
        [23, 120],
        [24, 120],
        [25, 120],
        [26, 120],
      ],
    );
    assert.deepEqual(
      p.signals.slice(6, 9).map((s) => s.onset),
      [125, 126, 127],
    );
    assert.deepEqual(p.attacks, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.deepEqual(p.mutedMarks, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    assert.deepEqual(
      [p.signals[0].owner, p.signals[0].actor, p.signals[0].contributors],
      [3, 4, [51, 52]],
    );
  },
  "recipe",
);

hostile("C2", [
  [
    "a fifth modifier",
    "range",
    (p) => {
      p.operations.push([15, 1]);
    },
  ],
  [
    "duplicate operations",
    "recipe",
    (p) => {
      p.operations[1] = p.operations[0];
    },
  ],
  [
    "order disagreement",
    "recipe",
    (p) => {
      p.effects.reverse();
    },
  ],
  [
    "an unavailable socket",
    "recipe",
    (p) => {
      p.sockets[0].pointMm[0] = 601;
    },
  ],
  [
    "zero mass",
    "range",
    (p) => {
      p.massG = 0;
    },
  ],
  [
    "excess command magnitude",
    "range",
    (p) => {
      p.operations[0][1] = 2147483648;
    },
  ],
  ["mutable ownership in the recipe", "shape", (p) => Object.assign(p, { owner: 2 })],
  [
    "duplicate signal",
    "signal",
    (p) => {
      p.signals[1].id = 1;
    },
  ],
  [
    "a missing contributor list",
    "signal",
    (p) => {
      p.signals[0].contributors = [];
    },
  ],
  [
    "a reused causal transfer",
    "signal",
    (p) => {
      p.signals[0].contributors = [51, 51];
    },
  ],
  [
    "a zero-length event",
    "signal",
    (p) => {
      p.signals[0].end = 120;
    },
  ],
  [
    "a score attack treated as chatter at five ticks",
    "signal",
    (p) => {
      p.attacks.splice(6, 1);
    },
  ],
  [
    "muting the mark with the sound",
    "signal",
    (p) => {
      p.mutedMarks.pop();
    },
  ],
  [
    "an invented bounce",
    "signal",
    (p) => {
      p.attacks.push(12);
    },
  ],
  [
    "suppression at six ticks",
    "signal",
    (p) => {
      p.signals[10].onset = 126;
    },
  ],
  [
    "suppression on a new receiver",
    "signal",
    (p) => {
      p.signals[10].receiver = 40;
    },
  ],
  [
    "a silent operation",
    "recipe",
    (p) => {
      p.effects[2].visible = "";
    },
  ],
]);

for (const view of consumers) {
  test(`${view} cannot lose a capability that survives in another projection`, async () => {
    const { encodePacket, decodePacket } = await api();
    for (let i = 0; i < 4; i++) {
      const partial = sample("C2");
      partial.views[view].splice(i, 1);
      await assert.rejects(encodePacket(partial), { code: "recipe" });
      // Lexicographer's rows 1–4 remove one operation apiece. Recompute
      // the physical reading too. Row 1 is 800 mm across, not 1,200.
      partial.operations.splice(i, 1);
      partial.effects.splice(i, 1);
      for (const other of consumers) if (other !== view) partial.views[other].splice(i, 1);
      const projections = source("A2.C2.Lexicographer").expected.projections;
      for (const consumer of consumers) {
        const resolved = projections[consumer][i + 1];
        partial.readings[consumer] = { resolved, supports: resolved[0] >= 1000 };
      }
      if (i === 0) {
        assert.equal(partial.dimensionsMm[0], 1200);
        await assert.rejects(encodePacket(partial), { code: "recipe" });
        partial.dimensionsMm[0] = 800;
        partial.hulls[0].boundsMm = [-400, -200, 400, 200];
        assert.equal(partial.readings[view].supports, false);
        const ghost = structuredClone(partial);
        ghost.readings[view].supports = true;
        await assert.rejects(encodePacket(ghost), { code: "recipe" });
      }
      assert.deepEqual(await decodePacket(await encodePacket(partial)), partial);
    }
  });
}

test("a new six-tick incidental stroke sounds, the player roles can reverse", async () => {
  const { validatePacket } = await api();
  const v = sample("C2");
  v.signals[10].onset = 126;
  v.attacks.push(11);
  v.signals[0].actor = 3;
  v.signals[0].owner = 4;
  assert.deepEqual(await validatePacket(v), v);
});

control(
  "revision 2 resolved support",
  sample("C2"),
  (p) => {
    p.readings.Workshop.supports = false;
  },
  (p) => {
    const expected = source("A2.C2.Lexicographer").expected.projections;
    assert.equal(p.profile.probeMm, 500);
    for (const view of consumers) {
      assert.deepEqual(p.readings[view].resolved, expected[view][0]);
      assert.equal(p.readings[view].supports, expected[view][0][0] / 2 >= p.profile.probeMm);
    }
  },
);
hostile("C2", [
  [
    "free Run stamp",
    "recipe",
    (p) => {
      p.stamps = 0;
    },
  ],
  [
    "double Run stamp",
    "recipe",
    (p) => {
      p.stamps = 2;
    },
  ],
  [
    "same-pair score time reversal despite matching attack order",
    "signal",
    (p) => {
      for (const a of [p.attacks, p.marks, p.mutedMarks]) [a[0], a[6]] = [a[6], a[0]];
      [p.signals[0], p.signals[6]] = [p.signals[6], p.signals[0]];
    },
  ],
  [
    "all views mirror a fictional magnetic radius",
    "recipe",
    (p) => {
      for (const view of consumers) p.readings[view].resolved[1] = 151;
    },
  ],
]);
test("Matter's taught 106, simultaneous sources and independent driver cut survive the handoff", async () => {
  const { encodePacket, decodePacket } = await api();
  const { input, expected } = source("A2.C2.Matter");
  const pulses: {
    signal: number;
    purpose: string;
    incident: number;
    channel: string;
    pitch: string;
    onset: number;
    end: number;
    emitter: number;
    receiver: number;
    operator: number;
    owner: number;
    contributors: number[];
  }[] = input.pulses;
  const signals = pulses.map(
    ({
      signal: id,
      purpose: signal,
      operator: actor,
      channel,
      incident,
      pitch,
      onset,
      end,
      emitter,
      receiver,
      owner,
      contributors,
    }) => ({
      id,
      signal,
      actor,
      channel,
      incident,
      pitch,
      onset,
      end,
      emitter,
      receiver,
      owner,
      contributors,
    }),
  );
  const ids = signals.map((s) => s.id);
  assert.deepEqual(ids, expected.attacks);
  assert.equal(signals[5].signal, "taught");
  assert.equal(signals[5].id, 106);
  assert.deepEqual([signals[0].end, input.driverCut, expected.interruptedEnd], [124, 122, 122]);
  const cut = {
    signal: signals[0].id,
    driverEnd: input.driverCut,
    audibleEnd: expected.interruptedEnd,
    reason: "driver separated",
  };
  const value = {
    ...sample("C2"),
    signals,
    marks: ids,
    mutedMarks: ids,
    attacks: ids,
    cuts: [cut],
  };
  assert.deepEqual(await decodePacket(await encodePacket(value)), value);
  for (const damage of [
    { ...value, attacks: ids.filter((id) => id !== 106) },
    { ...value, cuts: [{ ...cut, audibleEnd: 124 }] },
    { ...value, cuts: [{ ...cut, signal: 999 }] },
    { ...value, cuts: [cut, cut] },
  ])
    await assert.rejects(encodePacket(damage), { code: "signal" });
});

control(
  "Lexicographer physical roles",
  sample("C2"),
  (p) => {
    p.sockets[0].pointMm[1] *= -1;
  },
  (p) => {
    const base = source("A2.C2.Lexicographer").input.base;
    assert.deepEqual(
      [base.socket, base.action, base.rig, base.channels],
      ["top center", "bounce", "skin compresses", ["support", "sound"]],
    );
    assert.deepEqual(p.identity, {
      alias: base.alias,
      noun: base.noun,
      sound: base.sound,
      visible: base.visible,
    });
    assert.deepEqual(p.sockets.find((s) => s.role === 1)?.pointMm, [0, base.dimensionsMm[1] / 2]);
    assert.deepEqual([p.channelMask, p.actions, p.rig], [3, [1], [1]]);
  },
);
test("the generic recipe can be passive, without lending that property to a named active example", async () => {
  const { validatePacket } = await api();
  const p = sample("C2");
  p.sockets = [];
  p.actions = [];
  p.rig = [];
  p.channelMask = 0;
  assert.deepEqual(await validatePacket(p), p);
  p.channelMask = 0xffffffff;
  p.actions = [1, 0xffffffff];
  p.rig = [0xffffffff, 1];
  assert.deepEqual(await validatePacket(p), p);
  for (const field of ["actions", "rig"] as const) {
    const duplicate = structuredClone(p);
    duplicate[field].push(1);
    await assert.rejects(validatePacket(duplicate), { code: "recipe" });
    for (const value of [0, 2 ** 32]) {
      const bad = structuredClone(p);
      bad[field][0] = value;
      await assert.rejects(validatePacket(bad), { code: "range" });
    }
  }
});
