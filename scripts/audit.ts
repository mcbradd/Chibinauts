import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { stories, tactics, target } from "./stories.ts";

export const site = "https://mcbradd.github.io/GTFM_Party/";
export const digest = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
export type Manifest = { sha: string; files: Record<string, string> };
export function manifest(dir: string): Manifest {
  const build = JSON.parse(readFileSync(`${dir}/build.json`, "utf8"));
  const files: Record<string, string> = {};
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = `${entry.parentPath}/${entry.name}`;
    files[path.slice(dir.length + 1).replaceAll("\\", "/")] = digest(readFileSync(path));
  }
  return { sha: build.sha, files };
}

export async function audit(expected: Manifest, sha: string, request = fetch) {
  assert.equal(expected.sha, sha, "Published revision differs from checkout");
  assert(expected.files["build.json"] && expected.files["index.html"]);
  for (const [path, hash] of Object.entries(expected.files)) {
    const url = new URL(path.split("/").map(encodeURIComponent).join("/"), site);
    url.searchParams.set("audit", String(Date.now()));
    const response = await request(url, { signal: AbortSignal.timeout(20000), redirect: "error" });
    assert(response.ok, `${path}: HTTP ${response.status}`);
    assert.equal(
      digest(new Uint8Array(await response.arrayBuffer())),
      hash,
      `Live bytes differ for ${path}`,
    );
  }
  console.log(`Matched ${Object.keys(expected.files).length} live files at ${sha}`);
}

export function inventory(has: (path: string) => boolean = existsSync) {
  return Array.from(stories, ([id, goal]) => ({
    id,
    goal,
    kind: tactics.has(id) ? "tactic" : "board",
    live: has(target(id)),
  }));
}

export type Change = {
  sha: string;
  name: string;
  subject: string;
  bot: boolean;
  parents: number;
  date: string;
};
export function scores(history: Change[]) {
  const points = new Map<string, number>();
  for (const { name, bot, parents } of history) {
    if (bot || parents > 1) continue;
    points.set(name, (points.get(name) ?? 0) + 1);
  }
  return [...points].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

if (import.meta.main) {
  const expected = JSON.parse(readFileSync("manifest.json", "utf8"));
  for (let i = 0; ; i++) {
    try {
      await audit(expected, process.env.GITHUB_SHA ?? "");
      break;
    } catch (e) {
      if (i >= 2) throw e;
      console.warn(e);
      await wait(10000);
    }
  }
}
