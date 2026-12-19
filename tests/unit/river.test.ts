import assert from "node:assert/strict";
import test from "node:test";
import R from "@dimforge/rapier2d-deterministic-compat";
import { bank, describe as parse, river } from "../../src/games/edition/river.ts";

test("a supported plank is a step but walking into a crate pushes it", async () => {
  await R.init();
  const game = river();
  for (const noun of ["plank", "crate"]) {
    game.reset();
    game.drop(parse(noun), { x: noun === "plank" ? 500 : 245, y: 240 });
    for (let i = 0; i < 120; i++) game.step(0, false);
    const heights = [];
    for (let i = 0; i < 65; i++) {
      game.step(1, false);
      heights.push(game.hero.translation().y);
    }
    if (noun === "crate") {
      assert.ok(game.props[0].body.translation().x > 245);
      assert.ok(Math.min(...heights) > bank - 28);
    } else {
      let result: ReturnType<typeof game.step>;
      for (let i = 0; i < 320 && !result; i++) result = game.step(1, false);
      assert.equal(result, "won");
      assert.ok(Math.abs(game.props[0].body.translation().x - 500) < 2);
    }
  }
});
