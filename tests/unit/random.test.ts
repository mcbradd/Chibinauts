import assert from "node:assert/strict";
import test from "node:test";
import { randomSource } from "../../src/core/random.ts";

test("replay reproduces a level from the same seed", () => {
  const a = randomSource(42),
    b = randomSource(42);
  for (let i = 0; i < 1000; i++) {
    const n = a();
    assert.equal(n, b());
    assert.ok(n >= 0 && n < 1);
  }
  assert.notEqual(randomSource(7)(), randomSource(8)());
});
