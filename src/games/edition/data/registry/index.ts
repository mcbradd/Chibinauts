import { canonical, snapshot } from "../../contracts/bytes.ts";
import {
  choice,
  flag,
  id,
  list,
  type Parsed,
  requireThat,
  shape,
  shortId,
  text,
} from "../../contracts/validation.ts";

const namespace = choice(
  "family",
  "sense",
  "operation",
  "parameter",
  "form",
  "part",
  "socket",
  "rig",
  "action",
  "cue",
  "cause",
  "board",
  "district",
  "site",
  "lane",
  "receiver",
  "gauge",
  "supply",
  "world",
  "plate",
  "encounter",
  "commission",
  "brief",
  "card",
  "effect",
);
export type Namespace = Parsed<typeof namespace>;
const entry = shape({ space: namespace, id, key: text, owner: id, retired: flag });
const spelling = shape({ name: text, sense: shortId });
const schema = shape({
  blocks: list(shape({ owner: id, first: shortId, overflow: list(shortId) }), 0, 31),
  aliases: list(spelling),
  withdrawn: list(spelling),
  entries: list(entry),
});
export type Registry = Parsed<typeof schema>;
export type RegistryEntry = Parsed<typeof entry>;

const blockSize = 2048;
const ascii = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const index = (row: RegistryEntry) => `${row.space}:${row.id}`;
const token = (key: string) => /^[a-z0-9][a-z0-9._-]*$/.test(key);
const group = (row: RegistryEntry) => (row.space === "sense" ? `sense:${row.owner}` : row.space);

function allocations(blocks: Registry["blocks"]) {
  const baseOf = (n: number) => 1 + Math.floor((n - 1) / blockSize) * blockSize;
  const owners = new Set<number>();
  const reserved = new Map<number, number>();
  const extra = new Map<number, number>();
  for (const { first, owner } of blocks) {
    requireThat(
      !owners.has(owner) &&
        !reserved.has(first) &&
        baseOf(first) === first &&
        first + blockSize - 1 <= 65535,
      "registry",
      "sense block",
    );
    owners.add(owner);
    reserved.set(first, owner);
  }
  for (const { owner, overflow } of blocks) {
    for (const n of overflow) {
      requireThat(!reserved.has(baseOf(n)) && !extra.has(n), "registry", "sense allocation");
      extra.set(n, owner);
    }
  }
  return (n: number) => reserved.get(baseOf(n)) ?? extra.get(n);
}

/** Authoring accepts source order. Wire readers additionally require this
 * unique order. Stable machine keys are separate from localized labels. */
function normalize(raw: unknown): Registry {
  const result = schema(snapshot(raw), "registry");
  const { blocks, aliases, entries } = result;
  blocks.sort((a, b) => a.owner - b.owner);
  for (const b of blocks) b.overflow.sort((x, y) => x - y);
  aliases.sort((a, b) => ascii(a.name, b.name));
  entries.sort((a, b) => ascii(a.space, b.space) || a.id - b.id);
  result.withdrawn.sort((a, b) => ascii(a.name, b.name));
  const assigned = allocations(blocks);
  const keys = new Set<string>();
  const live = new Set<number>();
  const retiredIds = new Set<number>();
  let previous = "";
  for (const row of entries) {
    const { space, id: n, key, owner, retired } = row;
    if (space === "sense" || space === "operation" || space === "lane") shortId(n, space);
    const name = `${space}:${key}`;
    requireThat(
      token(key) && !keys.has(name) && previous !== index(row),
      "registry",
      "duplicate or invalid identity",
    );
    previous = index(row);
    keys.add(name);
    if (space === "sense") {
      requireThat(assigned(n) === owner, "registry", "unassigned sense");
      if (!retired) live.add(n);
      else retiredIds.add(n);
    }
  }
  for (const { name, sense } of aliases) {
    const label = `sense:${name}`;
    requireThat(token(name) && !keys.has(label) && live.has(sense), "registry", "alias");
    keys.add(label);
  }
  for (const { name, sense } of result.withdrawn) {
    const label = `sense:${name}`;
    requireThat(
      token(name) && !keys.has(label) && retiredIds.has(sense),
      "registry",
      "withdrawn alias",
    );
    keys.add(label);
  }
  return result;
}

export function wireRegistry(value: unknown): Registry {
  const registry = normalize(value);
  requireThat(canonical(registry) === canonical(value), "registry", "wire order");
  return registry;
}

/** Existing assignments survive source permutations, including retirement.
 * A new package can fill its reserved range regardless of other packages. */
export function checkRegistry(previous: unknown, incoming: unknown): Registry {
  const old = normalize(previous);
  const next = normalize(incoming);
  const blocks = new Map(next.blocks.map((b) => [b.owner, b]));
  for (const prior of old.blocks) {
    const current = blocks.get(prior.owner);
    requireThat(current?.first === prior.first, "registry", "moved block");
    const additional = new Set(current.overflow);
    requireThat(
      prior.overflow.every((n) => additional.has(n)),
      "registry",
      "lost overflow",
    );
  }
  const aliases = new Map(next.aliases.map((a) => [a.name, a.sense]));
  const history = new Map(next.withdrawn.map((a) => [a.name, a.sense]));
  for (const prior of old.withdrawn)
    requireThat(history.get(prior.name) === prior.sense, "registry", "lost alias tombstone");
  const retired = new Set(
    next.entries.filter((e) => e.space === "sense" && e.retired).map((e) => e.id),
  );
  for (const a of old.aliases) {
    if (aliases.get(a.name) === a.sense) continue;
    requireThat(!aliases.has(a.name) && retired.has(a.sense), "registry", "rebound alias");
    if (!history.has(a.name)) next.withdrawn.push(a);
    else requireThat(history.get(a.name) === a.sense, "registry", "alias history");
  }
  const pending = new Map(next.entries.map((e) => [index(e), e]));
  const highest = new Map<string, number>();
  for (const prior of old.entries) {
    const key = index(prior);
    const current = pending.get(key);
    requireThat(
      current &&
        current.key === prior.key &&
        current.owner === prior.owner &&
        (!prior.retired || current.retired),
      "registry",
      "missing, replaced or revived ID",
    );
    pending.delete(key);
    highest.set(group(prior), prior.id);
  }
  for (const row of pending.values()) {
    requireThat(row.id > (highest.get(group(row)) ?? 0), "registry", "backfilled ID");
  }
  return normalize(next);
}

export function appendId(value: unknown, newEntry: unknown): Registry {
  const prior = normalize(value);
  const added = entry(snapshot(newEntry), "entry");
  requireThat(!added.retired, "registry", "new tombstone");
  return checkRegistry(prior, { ...prior, entries: [...prior.entries, added] });
}

export function retireId(value: unknown, kind: unknown, number: unknown): Registry {
  const prior = normalize(value);
  const space = namespace(kind, "space");
  const n = id(number, "id");
  const row = prior.entries.find((e) => e.space === space && e.id === n);
  requireThat(row && !row.retired, "registry", "missing active ID");
  row.retired = true;
  if (space === "sense") {
    prior.withdrawn.push(...prior.aliases.filter((alias) => alias.sense === n));
    prior.aliases = prior.aliases.filter((alias) => alias.sense !== n);
  }
  return normalize(prior);
}

export function resolveId(value: unknown, kind: unknown, key: unknown): number {
  const registry = normalize(value);
  const space = namespace(kind, "space");
  const label = text(key, "key");
  const alias = space === "sense" ? registry.aliases.find((a) => a.name === label) : undefined;
  if (alias) return alias.sense;
  const row = registry.entries.find((e) => e.space === space && e.key === label);
  requireThat(row && !row.retired, "registry", "unavailable ID");
  return row.id;
}
