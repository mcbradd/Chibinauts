// Run only from trusted main. Never check out a contributor's tree.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { claims } from "./join.ts";
import { layout } from "./stories.ts";

const { issue, comment } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH ?? "", "utf8"));
assert(Number.isSafeInteger(issue.number) && comment.body === "/submit");
const pr = JSON.parse(
  execFileSync("gh", ["api", `repos/mcbradd/GTFM_Party/pulls/${issue.number}`], {
    encoding: "utf8",
  }),
);
assert(
  pr.user.id === comment.user.id && pr.base.ref === "main" && pr.state === "open" && !pr.draft,
);
const sha = pr.head.sha;
assert(/^[0-9a-f]{40}$/.test(sha) && Number.isSafeInteger(pr.number));
const match = /^board\/([a-z]+-[a-z]+)-(\d+)$/.exec(pr.head.ref);
assert(match);
const key = match[1];
const file = `boards/${key}.json`;
const owner = claims().get(key);
assert(
  owner && owner.login === pr.user.login && String(owner.id) === match[2],
  "Missing or expired reservation",
);

function git(...args: string[]) {
  return execFileSync("git", args, { encoding: "utf8" }).trimEnd();
}
git(
  "fetch",
  "--no-tags",
  "--no-recurse-submodules",
  "https://github.com/mcbradd/GTFM_Party.git",
  `refs/pull/${pr.number}/head`,
);
assert.equal(git("rev-parse", "FETCH_HEAD"), sha);
const parents = git("show", "-s", "--format=%P", sha);
assert(/^[0-9a-f]{40}$/.test(parents), "Submit one commit on main");
git("merge-base", "--is-ancestor", parents, "HEAD");
assert.equal(git("diff-tree", "-r", "--no-renames", "--name-status", parents, sha), `A\t${file}`);
assert(git("ls-tree", sha, file).startsWith("100644 blob "));
assert(Number(git("cat-file", "-s", `${sha}:${file}`)) <= 512);
const raw = execFileSync("git", ["cat-file", "blob", `${sha}:${file}`], { encoding: "utf8" });
assert(/^[[\]",.# \r\n\t]+$/.test(raw));
const board = JSON.parse(raw);
layout(key, board);
for (const name of readdirSync("boards").filter((n) => n.endsWith(".json"))) {
  assert.notDeepEqual(board, JSON.parse(readFileSync(`boards/${name}`, "utf8")), "Duplicate board");
}
writeFileSync(file, raw, { flag: "wx" });
appendFileSync(process.env.GITHUB_OUTPUT ?? "", `sha=${sha}\n`);
