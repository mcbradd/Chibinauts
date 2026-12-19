import assert from "node:assert/strict";
import counts from "./object-frequency.json" with { type: "json" };
import { missingObject } from "../src/games/edition/words.ts";
import type { Comment } from "./stories.ts";

export const slug = /^[a-z]{2,20}(?:-[a-z]{2,20}){0,2}$/;
export function objectPath(key: string) {
  const name = key.slice(7);
  assert(key.startsWith("object-") && slug.test(name) && name.length <= 42);
  return "objects/" + name + ".json";
}

// One vote per public account and noun. A player miss outranks the corpus prior.
export function ranked(comments: Comment[]) {
  const names = new Map<string, { votes: Set<string>; images: number }>();
  for (const [word, images] of Object.entries(counts))
    names.set(word.replaceAll(" ", "-"), { votes: new Set(), images });
  for (const c of comments) {
    const word = /^\/missing ([a-z-]{2,42})$/.exec(c.body.trim())?.[1];
    if (
      !word ||
      /^(con|prn|aux|nul)$/.test(word) ||
      !slug.test(word) ||
      c.created_at !== c.updated_at ||
      c.user.login.endsWith("[bot]")
    )
      continue;
    if (!names.has(word)) names.set(word, { votes: new Set(), images: 0 });
    names.get(word)!.votes.add(c.user.login.toLowerCase());
  }
  return [...names]
    .sort(([, a], [, b]) => b.votes.size - a.votes.size || b.images - a.images)
    .filter(([name]) => missingObject(name.replaceAll("-", " ")))
    .map(([name, { votes, images }]) => ({ key: "object-" + name, votes: votes.size, images }));
}
