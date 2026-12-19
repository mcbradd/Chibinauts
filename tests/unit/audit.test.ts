import assert from "node:assert/strict";
import test from "node:test";
import { audit, digest, inventory, scores } from "../../scripts/audit.ts";

test("a stale revision or changed asset fails even with matching metadata", async () => {
  const hash = digest(Buffer.from("ok"));
  const expected = {
    sha: "abc",
    files: { "build.json": hash, "index.html": hash, "assets/a.js": hash },
  };
  const ok = async () => new Response("ok");
  await audit(expected, "abc", ok);
  await assert.rejects(audit(expected, "other", ok), /revision/);
  await assert.rejects(
    audit(
      expected,
      "abc",
      async (url) => new Response(String(url).includes("a.js") ? "changed" : "ok"),
    ),
    /a.js/,
  );
  await assert.rejects(
    audit(expected, "abc", async () => new Response("", { status: 404 })),
    /404/,
  );
});
test("rank human contributions, including initial and studio commits, without merges or bots", () => {
  const commit = {
    sha: "abc",
    name: "Kai",
    subject: "Add course",
    date: "",
    parents: 1,
    bot: false,
  };
  assert.deepEqual(
    scores([
      commit,
      { ...commit, parents: 0 },
      { ...commit, parents: 2 },
      { ...commit, bot: true },
      { ...commit, name: "Sky" },
    ]),
    [
      ["Kai", 2],
      ["Sky", 1],
    ],
  );
});
test("count only delivered files in their assigned catalog", () => {
  const items = inventory((path) =>
    ["boards/ember-arch.json", "boards/amber-jump.json", "tactics/ember-jump.json"].includes(path),
  );
  assert.deepEqual(
    items.filter((c) => c.live).map((c) => c.id),
    ["ember-arch", "ember-jump"],
  );
  assert.equal(items.filter((c) => !c.live).length, items.length - 2);
});
