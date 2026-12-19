import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, hostile, sample } from "./oracle.ts";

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
      // Removing the source operation and all corresponding capabilities is legal.
      partial.operations.splice(i, 1);
      partial.effects.splice(i, 1);
      for (const other of consumers) if (other !== view) partial.views[other].splice(i, 1);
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
