import assert from "node:assert/strict";
import test from "node:test";
import {
  linkedRequests,
  listed,
  mayRetry,
  objections,
  result,
  route,
  sent,
  stewardSummary,
  summaryLine,
} from "../../scripts/contributions.ts";

const run = {
  id: 1,
  head_sha: "abc",
  head_branch: "main",
  path: "",
  display_title: "",
  event: "push",
  run_attempt: 1,
  updated_at: new Date(0).toISOString(),
  html_url: "",
  conclusion: "success",
};
const suite = (conclusion: string, name = "Run npm test") => [
  { name: "test", conclusion, steps: [{ name, conclusion }] },
];
test("only an executed, successful suite and run can pass", () => {
  assert.equal(result(run, suite("success")), "pass");
  assert.equal(result(run, []), "wait");
  assert.equal(result({ ...run, conclusion: null }, suite("success")), "wait");
  assert.equal(result({ ...run, conclusion: "failure" }, suite("failure", "Run npm ci")), "wait");
  assert.equal(result({ ...run, conclusion: "failure" }, suite("failure")), "fail");
});
test("route renamed protected paths and community submissions separately", () => {
  assert.equal(route([{ filename: "README.md" }]), "ordinary");
  assert.equal(
    route([{ filename: "src/f.ts", previous_filename: ".github/workflows/pages.yml" }]),
    "sensitive",
  );
  assert.equal(route([{ filename: "boards/test.json" }]), "community");
  assert.equal(route([{ filename: "tactics/test.json" }]), "community");
});
test("only the bot can mark a response as sent and a new revision is independent", () => {
  const note = { user: { login: "github-actions[bot]" }, body: "<!-- steward:fix-abc -->" };
  assert(sent([note], "fix-abc"));
  assert(!sent([note], "fix-def"));
  assert(!sent([{ ...note, user: { login: "contributor" } }], "fix-abc"));
});
test("backoff and two retries, no replay on success", () => {
  const failed = { ...run, conclusion: "failure" };
  assert(!mayRetry(run));
  assert(!mayRetry(failed, 59999));
  assert(mayRetry(failed, 60000));
  assert(!mayRetry({ ...failed, run_attempt: 2 }, 119999));
  assert(mayRetry({ ...failed, run_attempt: 2 }, 120000));
  assert(!mayRetry({ ...failed, run_attempt: 3 }));
});
test("one reviewer cannot clear another reviewer's objection", () => {
  const objection = { user: { login: "a" }, body: "", commit_id: "a", state: "CHANGES_REQUESTED" };
  const ok = { ...objection, state: "APPROVED" };
  assert(objections([objection, { ...ok, user: { login: "b" } }]));
  assert(!objections([objection, ok]));
});
test("deduplicate local CR links and ignore other repositories", () => {
  assert.deepEqual(
    linkedRequests(
      "Fix #12 and #12 via https://github.com/mcbradd/GTFM_Party/pull/14 https://github.com/other/project/pull/15",
    ),
    [12, 14],
  );
});

test("published credit requires an exact collection entry", () => {
  const row = "- [ember-arch](https://mcbradd.github.io/GTFM_Party/?board=ember-arch) · board";
  assert(listed(`# Collection\r\n${row}\r\n`, "ember-arch", "board"));
  assert(!listed(row, "ember-arch", "tactic"));
  assert(!listed(`${row}-other`, "ember-arch", "board"));
  assert(!listed(row.replace("arch)", "arch-long)"), "ember-arch", "board"));
  assert(!listed(row.replace("https://", "https://example.org/https://"), "ember-arch", "board"));
});
test("log metadata stays in a single indented text line", () => {
  assert.equal(summaryLine("Reviewed\r\n# Heading"), "    Reviewed  # Heading");
});
test("steward summary uses fixed links and reports failure separately", () => {
  assert.match(stewardSummary(false), /Reconciliation failed/);
  assert.match(stewardSummary(true), /Reconciliation completed/);
  for (const passed of [false, true]) {
    const links = [...stewardSummary(passed).matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    assert.deepEqual(
      links,
      ["actions/workflows/pages.yml", "issues", "pulls"].map(
        (path) => `https://github.com/mcbradd/GTFM_Party/${path}`,
      ),
    );
  }
  assert(!summaryLine("##[warning]message").includes("##["));
});
