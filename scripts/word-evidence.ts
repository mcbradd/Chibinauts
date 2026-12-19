import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { briefs, orderOf, prerequisites } from "../src/games/edition/vocabulary.ts";
import { objectPath } from "./object-queue.ts";

// Trust only matching word contracts and data from a successful main release.
// Changing a parent also invalidates the evidence for all of its descendants.
export function evidence() {
  const result: Record<string, string> = {};
  for (const key of orderOf(briefs)) {
    const path = objectPath(key);
    if (!existsSync(path)) continue;
    const brief = briefs.get(key)!;
    const parents = prerequisites(brief).map((id) => result[id]);
    if (parents.some((id) => !id)) continue;
    const data = JSON.parse(readFileSync(path, "utf8"));
    result[key] = createHash("sha256")
      .update(JSON.stringify([brief, parents, data]))
      .digest("hex");
  }
  return result;
}
export function confirmed(live: Record<string, string>) {
  return new Set(
    Object.entries(evidence())
      .filter(([key, value]) => live[key] === value)
      .map(([key]) => key),
  );
}
