import assert from "node:assert/strict";
import test from "node:test";
import { summary } from "../../src/games/gtfm_party/panels.ts";

const scores = [-1, 2, 0, 2, -5, 0];
function report(arrived: boolean) {
  return summary(
    {
      turn: 3,
      scores,
      delta: arrived ? 3 : -5,
      runners: [true, true, true, arrived, false, false].map((done) => ({
        done,
        finishTick: done ? 42 : undefined,
        wait: 0,
        cell: 0,
      })),
    },
    3,
  );
}
test("maker beats two, ties three or misses the exit", () => {
  const result = report(true);
  assert.equal(result.maker, "P4 · You");
  assert.deepEqual(
    result.players.map((p) => p.done),
    [true, true, true, true, false, false],
  );
  assert.equal(result.reason, "1 for finishing + 2 beaten = +3");
  assert.equal(result.total, "-1 + 3 = 2");
  assert.equal(report(false).reason, "Maker missed the exit · −5");
  assert.equal(report(false).total, "7 − 5 = 2");
});
test("all tied winners keep their scores and seat identity", () => {
  assert.deepEqual(
    report(true)
      .players.filter((p) => p.won)
      .map((p) => [p.name, p.score]),
    [
      ["P2", 2],
      ["P4 · You", 2],
    ],
  );
});
