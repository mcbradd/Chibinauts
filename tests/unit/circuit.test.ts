import assert from "node:assert/strict";
import test from "node:test";
import { act, advance, create } from "../../src/games/wordway/match.ts";
import { path } from "../../src/games/wordway/physics.ts";

for (let people = 0; people <= 6; people++) {
  test(people + " humans can finish a full circuit", () => {
    const s = create(Array.from({ length: 6 }, (_, i) => i < people));
    const turns = new Set<number>();
    let ticks = 0;
    while (s.phase !== "final" && ticks++ < 4100) {
      if (s.phase === "race") {
        turns.add(s.turn);
        for (let i = 0; i < people; i++) {
          const r = s.runners[i];
          if (!r.done && !r.wait) {
            const dir = path(s, r.cell)?.[0];
            assert.ok(dir);
            act(s, i, { kind: "move", dir });
          }
        }
      }
      if (s.phase === "score") for (let i = 0; i < people; i++) assert.ok(s.runners[i].done);
      advance(s);
    }
    assert.equal(s.phase, "final");
    assert.equal(turns.size, 6);
    assert.equal(s.scores.length, 6);
    assert.ok(s.scores.every((v) => Number.isInteger(v) && Math.abs(v) <= 5));
  });
}
