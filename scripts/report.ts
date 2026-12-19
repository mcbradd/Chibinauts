import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { type Change, inventory, manifest, scores, site } from "./audit.ts";

const repo = "mcbradd/GTFM_Party";
const github = `https://github.com/${repo}`;
const branch = `${github}/blob/live-report`;
const build = JSON.parse(readFileSync("dist/build.json", "utf8"));
assert.equal(build.sha, process.env.GITHUB_SHA);
const catalog = inventory();
const shipped = catalog.filter((item) => item.live);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  for (const { id, kind } of shipped) {
    await page.goto(`${site}?${kind}=${id}`);
    await page
      .getByRole("button", { name: kind === "board" ? "Play board" : "Watch bot" })
      .click({ timeout: 10000 });
    await page.locator("#status").filter({ hasText: id }).waitFor({ timeout: 10000 });
  }
} finally {
  await browser.close();
}

const history: Change[] = execFileSync(
  "gh",
  [
    "api",
    "--paginate",
    `repos/${repo}/commits?sha=${build.sha}&per_page=100`,
    "--jq",
    '.[] | {sha, name: (.author.login // ""), bot: (.author.type == "Bot"), parents: (.parents|length), subject: (.commit.message|split("\\n")[0]), date:.commit.committer.date[0:10]}',
  ],
  { encoding: "utf8", maxBuffer: 16000000 },
)
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
assert.equal(history[0].sha, build.sha);
const safe = (s: string) =>
  s.replace(/[^\p{L}\p{N} .,!?()'’+-]/gu, (c) => `&#${c.codePointAt(0)};`);
for (const entry of history) {
  entry.name = entry.name
    ? `[@${safe(entry.name)}](https://github.com/${encodeURIComponent(entry.name)})`
    : `Unlinked author (${entry.sha.slice(0, 7)})`;
}
const issues: { number: number; title: string; state: string }[] = execFileSync(
  "gh",
  [
    "api",
    "--paginate",
    `repos/${repo}/issues?state=all&per_page=100`,
    "--jq",
    ".[] | select(.pull_request == null and .number != 5) | {number,title,state}",
  ],
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));
const closed = issues.filter((i) => i.state === "closed").length;
const roadmap = issues
  .map(
    (i) =>
      `- ${i.state === "closed" ? "Closed" : "Open"} · [#${i.number}](${github}/issues/${i.number}) ${safe(i.title)}`,
  )
  .join("\n");
const points = scores(history);
const link = (sha: string) => `[${sha.slice(0, 7)}](${github}/commit/${sha})`;
const header = `[Play Wordway](${site}) · [Release report](${branch}/README.md) · [High Score](${branch}/HIGH_SCORE.md) · [Change log](${branch}/CHANGELOG.md) · [Remaining work](${branch}/TODO.md)

Verified **v${build.version}** · ${link(build.sha)} · [Arcade run](${github}/actions/runs/${process.env.GITHUB_RUN_ID}) · Built ${build.time}`;
mkdirSync("report", { recursive: true });
function save(file: string, body: string) {
  writeFileSync(`report/${file}`, `${body}\n`);
}
function page(file: string, title: string, body: string) {
  save(`${file}.md`, `# ${title}\n\n${header}\n\n${body}`);
}
const changes = history
  .filter((c) => c.parents <= 1)
  .map(
    (c) =>
      `| ${c.date} | ${link(c.sha)} | ${safe(c.subject)} | ${c.name} | ${c.bot ? "—" : "+1"} |`,
  );
const table = "| UTC | Commit | Change | Author | Points |\n| --- | --- | --- | --- | ---: |\n";
page("CHANGELOG", "Change log", table + changes.join("\n"));
page(
  "HIGH_SCORE",
  "High Score",
  `Thanks to everyone who helped ship Wordway. Each human-authored commit in this release’s history earns **one point** for its GitHub author, including code, tests, design, documentation and Studio deliveries. Merge commits and bots earn none. A squash counts once. Unlinked authors appear by commit until GitHub links their account. These credits are separate from race scores.

| Contributor | Points |
| --- | ---: |
${points.map(([name, n]) => `| ${name} | ${n} |`).join("\n")}

[See every point and its commit](${branch}/CHANGELOG.md)`,
);
const groups = ["board", "tactic"].map((kind) => {
  const all = catalog.filter((c) => c.kind === kind);
  return {
    title: kind === "board" ? "Courses" : "CPU tactics",
    total: all.length,
    count: all.filter((c) => c.live).length,
  };
});
const pending = catalog.length - shipped.length;
page(
  "TODO",
  `${pending} community stories left`,
  `[Reserve a story on #5](${github}/issues/5) with /join. This list includes temporary reservations. Wait for the bot to confirm your assignment. [Submission guide](${github}/blob/main/CONTRIBUTING.md)

[Track other game work](${github}/issues?q=is%3Aissue+is%3Aopen)

| Story | Type | Design goal |
| --- | --- | --- |
${catalog
  .filter((c) => !c.live)
  .map((c) => `| ${c.id} | ${c.kind} | ${c.goal} |`)
  .join("\n")}`,
);
const files = manifest("dist");
save("manifest.json", JSON.stringify(files, null, 2));
page(
  "README",
  "Wordway · Live release",
  `Arcade compared all ${Object.keys(files.files).length} [published files](${branch}/manifest.json) with the tested build, ran desktop and phone Chromium scenarios and opened every listed community entry on Pages.

## Project progress

${closed} of ${issues.length} project issues closed at verification, excluding the ongoing sign-up thread. Issue status tracks planning. The catalog below counts playable designs.

${roadmap}

## Community catalog

| Track | Published | Planned | Left |
| --- | ---: | ---: | ---: |
${groups.map((g) => `| ${g.title} | ${g.count} | ${g.total} | ${g.total - g.count} |`).join("\n")}
| **Total** | **${shipped.length}** | **${catalog.length}** | **${pending}** |

## Latest changes

${table}${changes.slice(0, 5).join("\n")}

## Play the collection

${shipped.map((c) => `- [${c.id}](${site}?${c.kind}=${c.id}) · ${c.kind}`).join("\n")}`,
);
save(
  "scoreboard.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="80" viewBox="0 0 800 80">
<rect width="800" height="80" rx="12" fill="#201539"/>
<g font-family="sans-serif" font-size="23" font-weight="bold" fill="#ffe379">
<text x="22" y="33">Verified · ${build.sha.slice(0, 7)}</text>
<text x="22" y="62" font-size="19" fill="#fff">Community catalog</text>
${groups.map((g, i) => `<g transform="translate(${272 + i * 260} 0)"><text y="37" fill="#fff">${g.title} · ${g.count}/${g.total}</text><path d="M0 56h235" stroke="#584475" stroke-width="9"/><path d="M0 56h${(235 * g.count) / g.total}" stroke="${i ? "#ff95bf" : "#59ffcd"}" stroke-width="9"/></g>`).join("")}
</g></svg>`,
);
