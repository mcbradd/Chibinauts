import { bytesOf, canonical, fingerprint, packetLimits, sha256, snapshot } from "./bytes.ts";
import { operations, readRecipe, resolvedTraits } from "./c2.ts";
import { readSimulation } from "./c4.ts";
import {
  ContractError,
  choice,
  evidenceRevision,
  hash,
  id,
  label,
  list,
  type Parsed,
  record,
  requireThat,
  same,
  shape,
  unique,
} from "./validation.ts";

// The bindings are the v1 producer order and dependency graph. They
// identify synthetic namespaces only. They allocate no runtime identifiers.
const families = ["C1", "C2", "C3", "C4", "C5", "C6"] as const;
type Family = (typeof families)[number];
const dependencies: Record<Family, Family[]> = {
  C1: [],
  C2: ["C1"],
  C3: ["C1", "C2"],
  C4: ["C1", "C2", "C3"],
  C5: ["C1", "C3", "C4"],
  C6: ["C1", "C2", "C3", "C4", "C5"],
};
const owners: Record<Family, string[]> = {
  C1: ["Integrator", "Librarian", "PressEditor"],
  C2: ["Lexicographer", "ArtTools", "Matter", "Session", "Mix", "Layout", "Spark", "Director"],
  C3: ["Survey", "Atlas", "Habitat", "Receiver", "Cartographer"],
  C4: [
    "Mechanic",
    "Session",
    "Matter",
    "Mix",
    "Layout",
    "Rooms",
    "Wire",
    "Safety",
    "Animator",
    "Spark",
    "Director",
    "Mission",
    "Dispatch-B",
  ],
  C5: [
    "Session",
    "Rooms",
    "Vault",
    "Wire",
    "Safety",
    "Animator",
    "Spark",
    "Decisions",
    "Conductor",
  ],
  C6: ["Decisions", "Hands", "Session", "Rooms", "Vault", "Conductor", "Scribe", "Lens", "Layout"],
};
const names: Record<Family, string[]> = {
  C1: ["C1"],
  C2: ["C2"],
  C3: ["C3"],
  C4: ["C4", "bell", "command", "snapshot"],
  C5: ["C5", "lock", "save"],
  C6: ["C6"],
};
const direction = "docs/production2/direction.md";
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

type Reading = string | number | boolean | null | Reading[] | { [field: string]: Reading };
// Upstream observations have heterogeneous shapes. They never enter a
// production packet. Canonical snapshot has already bounded the JSON tree.
function observation(v: unknown): Reading {
  if (v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean")
    return v;
  if (Array.isArray(v)) return v.map(observation);
  record(v, "observation");
  return Object.fromEntries(Object.entries(v).map(([key, value]) => [key, observation(value)]));
}
const member = shape({
  id: label,
  owner: label,
  path: label,
  sha256: hash,
  refusals: id,
  consumer: label,
  input: label,
  inputSHA256: hash,
  project: label,
  value: observation,
});
const fixture = shape({ name: label, bytes: id, sha256: hash });
const bundle = shape({
  packet: label,
  owner: choice("Integrator"),
  requires: list(label),
  members: list(member, 1),
  fixtures: list(fixture, 1),
});
const inventory = shape({
  revision: id,
  proposals: hash,
  sourcePack: hash,
  bellInputs: hash,
  bellOutputs: hash,
  effects: hash,
  timing: hash,
  packets: list(bundle, 6, 6),
});
type Inventory = Parsed<typeof inventory>;
export type Published = { inputs: Record<string, Uint8Array>; vectors: Record<string, unknown> };
export type Observation = Pick<Parsed<typeof member>, "id" | "consumer" | "value">;

function project(source: unknown, path: string): unknown {
  let current = source;
  for (const key of path.split(".")) {
    requireThat(
      current !== null && typeof current === "object" && Object.hasOwn(current, key),
      "manifest",
      path,
    );
    current = Reflect.get(current, key);
  }
  return current;
}

function checkRoster(m: Inventory) {
  requireThat(m.revision === evidenceRevision, "manifest", "revision");
  for (const [index, family] of families.entries()) {
    const p = m.packets[index];
    requireThat(
      p.packet === `${family}.v1` &&
        same(
          p.requires,
          dependencies[family].map((n) => `${n}.v1`),
        ) &&
        same(
          p.members.map((row) => row.owner),
          owners[family],
        ) &&
        same(
          p.fixtures.map((f) => f.name),
          names[family],
        ),
      "manifest",
      family,
    );
    for (const row of p.members) {
      const key = `A2.${family}.${row.owner}`;
      const root = row.owner === "Librarian" ? "scripts/edition/cases" : "tests/unit/edition";
      requireThat(row.id === key && row.path === `${root}/${key}/proposal.json`, "manifest", key);
    }
  }
}

function copySources(m: Inventory, inputs: Published["inputs"]) {
  const paths = m.packets.flatMap((p) => p.members.map((r) => r.path));
  requireThat(Object.keys(inputs).length === paths.length + 1, "manifest", "sources");
  const files = new Map<string, Uint8Array>();
  for (const path of [...paths, direction]) {
    const desc = Object.getOwnPropertyDescriptor(inputs, path);
    requireThat(
      desc?.enumerable &&
        desc.value instanceof Uint8Array &&
        desc.value.byteLength <= packetLimits.bytes,
      "manifest",
      path,
    );
    files.set(path, new Uint8Array(desc.value));
  }
  return files;
}

async function checkSources(m: Inventory, files: Map<string, Uint8Array>) {
  const sources = new Map<string, unknown>();
  const lines: string[] = [];
  const art: string[] = [];
  for (const [path, raw] of Array.from(files.entries()).sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  )) {
    const line = `${await sha256(raw)}  ${path}\n`;
    if (path !== direction) lines.push(line);
    if (path === direction || /\/A2\.C4\.(Director|Spark)\//.test(path)) art.push(line);
  }
  requireThat(
    (await sha256(lines.join(""))) === m.proposals && (await sha256(art.join(""))) === m.sourcePack,
    "manifest",
    "source pack",
  );
  for (const p of m.packets)
    for (const row of p.members) {
      const bytes = files.get(row.path);
      requireThat(bytes && (await sha256(bytes)) === row.sha256, "manifest", row.id);
      const source: unknown = JSON.parse(decoder.decode(bytes));
      record(source, row.id);
      requireThat(
        source.packet === p.packet &&
          source.owner === row.owner &&
          Array.isArray(source.refusals) &&
          source.refusals.length === row.refusals,
        "manifest",
        row.id,
      );
      const input = project(source.input, row.input);
      const observed = project(source.expected, row.project);
      requireThat(
        (await sha256(JSON.stringify(input))) === row.inputSHA256 &&
          canonical(observed) === canonical(row.value),
        "manifest",
        row.id,
      );
      sources.set(row.id, source);
    }
  return (key: string, path: string) => project(sources.get(`A2.${key}`), path);
}

type GetSource = (key: string, path: string) => unknown;
const effect = shape({
  id: label,
  trigger: label,
  moving: label,
  still: label,
  author: label,
  consumer: label,
});
async function checkEffects(m: Inventory, get: GetSource, text: string) {
  const lines = text.split(/\r?\n/).filter((line) => /^\| [FB]\d{2} · /.test(line));
  const rows = get("C4.Director", "input.effects");
  const observed = list(effect, 40, 40)(rows, "effects");
  requireThat(
    lines.length === observed.length && unique(observed.map((r) => r.id)),
    "manifest",
    "effects",
  );
  for (const [n, r] of observed.entries()) {
    const row = `| ${r.id} · ${r.trigger} | ${r.moving} | ${r.still} | ${r.author} → ${r.consumer} |`;
    requireThat(lines[n] === row, "manifest", r.id);
  }
  for (const role of ["C4.Director", "C4.Spark"])
    requireThat(
      (await sha256(JSON.stringify(get(role, "input.effects")))) === m.effects,
      "manifest",
      "effects",
    );
  requireThat(
    canonical(get("C4.Spark", "expected.budget")) ===
      canonical({ fieldPixels: 524288, boardPixels: 131072, letterPixels: 262144 }),
    "manifest",
    "area",
  );
}
async function checkBell(m: Inventory, get: GetSource) {
  for (const role of ["C4.Matter", "C4.Mission", "C4.Dispatch-B"]) {
    const takes = get(role, "input.bell.trials");
    const outcomes = get(role, "expected.bell.trials");
    requireThat(
      Array.isArray(takes) &&
        Array.isArray(outcomes) &&
        takes.length === 24 &&
        outcomes.length === takes.length &&
        (await sha256(JSON.stringify(takes))) === m.bellInputs &&
        (await sha256(JSON.stringify(outcomes))) === m.bellOutputs,
      "manifest",
      "Bell",
    );
    if (role === "C4.Matter")
      for (const [n, take] of takes.entries())
        readSimulation({
          evidence: evidenceRevision,
          packet: "C4.v1",
          kind: "bell",
          take,
          result: outcomes[n],
        });
  }
}

async function checkJoins(m: Inventory, get: GetSource, v: Record<string, unknown>) {
  function agree(field: string, a: unknown, ...rest: unknown[]) {
    const first = canonical(a);
    requireThat(
      rest.every((b) => canonical(b) === first),
      "manifest",
      field,
    );
  }
  // The opening and recovery examples share this release. Synthetic IDs
  // from unrelated proposal namespaces are deliberately not resolved here.
  agree(
    "content",
    project(v.C1, "content"),
    project(v.C3, "opening.content"),
    project(v.save, "content"),
  );
  agree("save version", project(v.C1, "release.save"), project(v.save, "save"));
  const grant = project(v.C1, "sample.grant");
  const reservation = get("C1.PressEditor", "input.reservation");
  for (const [a, b] of [
    ["original", "sample"],
    ["id", "grant"],
    ["owner", "owner"],
    ["confirmation", "confirmation"],
  ])
    agree(a, project(grant, a), project(reservation, b));
  agree("slug", project(v.C1, "sample.slug"), project(reservation, "story"));
  // A self-consistent profile can still disagree with the producer.
  // Reconstruct the whole key and every omit-one reading from the
  // independent key list, including numeric traits and ordered IDs.
  const recipe = readRecipe(v.C2);
  const keys = list(operations, 1)(get("C2.Lexicographer", "input.keys"), "recipe keys");
  agree("full recipe", keys[0], recipe.operations);
  agree(
    "operations",
    get("C2.Lexicographer", "input.operations"),
    recipe.effects.map((e) => [e.operation, e.trait, e.part, e.cue, e.need, e.visible]),
  );
  agree(
    "signals",
    get("C2.Lexicographer", "input.signals"),
    recipe.signals.map((s) => [
      s.id,
      s.emitter,
      s.receiver,
      s.signal,
      s.pitch,
      s.incident,
      s.contributors,
      s.onset,
      s.end,
      s.owner,
      s.actor,
    ]),
  );
  const rows = keys.map((key) => {
    const included = new Set(key.map(([operation]) => operation));
    const effects = recipe.effects.filter((e) => included.has(e.operation));
    return [
      ...resolvedTraits(recipe, key),
      [recipe.basePart, ...effects.map((e) => e.part)],
      [recipe.baseCue, ...effects.map((e) => e.cue)],
    ];
  });
  for (const view of Object.keys(recipe.readings))
    agree(view, rows, get("C2.Lexicographer", `expected.projections.${view}`));
  agree("audible", get("C2.Director", "expected.audible"), get("C2.Spark", "expected.attacks"));
  agree(
    "ledger",
    get("C3.Atlas", "expected.ledger.scores"),
    get("C3.Habitat", "expected.verdict.scores"),
    project(v.C3, "verdict.scores"),
  );
  agree("receipt history", get("C3.Atlas", "expected.ledger.effects"), project(v.C3, "receipts"));
  agree("target", get("C4.Session", "input.command"), project(v.C4, "command"));
  agree("original disposition", get("C4.Session", "expected.final"), project(v.C4, "receipt"));
  agree(
    "route",
    get("C5.Decisions", "expected.requoted.route"),
    get("C6.Decisions", "expected.preview.route"),
    project(v.lock, "proposed"),
  );
  agree("offer", get("C6.Layout", "input.quote"), project(v.C6, "quote"));
  agree("withdrawal", get("C6.Layout", "expected.travelOnly"), project(v.C6, "travelOnly"));
  agree("published default", get("C6.Layout", "input.fallback"), project(v.C6, "fallback"));
  agree("timeout", get("C6.Layout", "expected.expired"), project(v.C6, "expired"));
  for (const role of ["C5.Rooms", "C5.Wire"]) {
    const trace = [get(role, "input.aligned"), get(role, "expected.aligned")];
    requireThat((await sha256(JSON.stringify(trace))) === m.timing, "manifest", "timing");
    agree("old schedule", trace[0], project(v.C5, "aligned"));
    agree("displaced schedule", trace[1], project(v.C5, "timing"));
  }
}

type Validate = (value: unknown) => Promise<{ packet: string }>;
export async function checkManifest(
  manifest: unknown,
  published: Published,
  trustedDigest: string,
  validate: Validate,
): Promise<Observation[]> {
  try {
    const m = inventory(snapshot(manifest), "manifest");
    checkRoster(m);
    const files = copySources(m, published.inputs);
    const vectors = snapshot(published.vectors);
    record(vectors, "vectors");
    requireThat((await fingerprint(m)) === trustedDigest, "manifest", "trust");
    requireThat(
      Object.keys(vectors).length === m.packets.flatMap((p) => p.fixtures).length,
      "manifest",
      "vectors",
    );
    for (const p of m.packets)
      for (const f of p.fixtures) {
        const value = await validate(vectors[f.name]);
        const raw = bytesOf(value);
        requireThat(
          value.packet === p.packet && raw.length === f.bytes && (await sha256(raw)) === f.sha256,
          "manifest",
          f.name,
        );
      }
    const get = await checkSources(m, files);
    await checkEffects(m, get, decoder.decode(files.get(direction)));
    await checkBell(m, get);
    await checkJoins(m, get, vectors);
    return m.packets.flatMap((p) =>
      p.members.map(({ id, consumer, value }) => ({ id, consumer, value })),
    );
  } catch (e) {
    if (e instanceof ContractError && e.code === "manifest") throw e;
    throw new ContractError("manifest", "inventory or observation");
  }
}

/** Diff two inventories in dependency order. A changed consumer always
 * invalidates its dependents even if they still cite the old version. */
export function affectedPackets(before: unknown, after: unknown): Family[] {
  const a = inventory(snapshot(before), "before");
  const b = inventory(snapshot(after), "after");
  const affected = new Set<Family>();
  if (a.revision !== b.revision) affected.add("C1");
  if (
    a.sourcePack !== b.sourcePack ||
    a.effects !== b.effects ||
    a.bellInputs !== b.bellInputs ||
    a.bellOutputs !== b.bellOutputs
  )
    affected.add("C4");
  if (a.timing !== b.timing) affected.add("C5");
  for (const [n, family] of families.entries()) {
    if (
      canonical(a.packets[n]) !== canonical(b.packets[n]) ||
      dependencies[family].some((parent) => affected.has(parent))
    )
      affected.add(family);
  }
  // A proposal aggregate with no attributable member edit cannot be localized.
  if (
    a.proposals !== b.proposals &&
    a.packets.every((p, i) =>
      same(
        p.members.map((x) => x.sha256),
        b.packets[i].members.map((x) => x.sha256),
      ),
    )
  )
    return [...families];
  return families.filter((f) => affected.has(f));
}
