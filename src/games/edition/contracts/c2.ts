import {
  bounds,
  choice,
  evidence,
  id,
  integer,
  label,
  list,
  nullable,
  type Parsed,
  point,
  requireThat,
  same,
  seat,
  shape,
  shortId,
  signed,
  text,
  tuple,
  u32,
  unique,
} from "./validation.ts";

export const operations = list(tuple(shortId, signed), 0, 4);
const effect = shape({
  operation: shortId,
  trait: label,
  part: id,
  cue: id,
  need: label,
  visible: text,
});
const view = list(shortId, 0, 4);
export const pitch = choice("low", "middle", "high");
const signal = shape({
  id,
  emitter: id,
  receiver: id,
  signal: choice("score", "taught", "chatter", "warning", "action"),
  pitch: nullable(pitch),
  channel: label,
  incident: id,
  contributors: list(id),
  onset: u32,
  end: u32,
  owner: nullable(seat),
  actor: nullable(seat),
});
const hull = shape({ shape: choice("box", "ellipse", "capsule"), boundsMm: bounds });
const socket = shape({ role: id, pointMm: point });
// Width, magnetic reach, wake radius and supported load. Dimensions are
// millimetres, load is grams. The final two lists retain part and cue IDs.
const reading = shape({
  resolved: tuple(id, u32, u32, u32, list(id), list(id)),
  supports: choice(true, false),
});
const profile = shape({
  base: tuple(id, u32, u32, u32),
  changes: list(tuple(shortId, signed, signed, signed, signed)),
  probeMm: signed,
});
const cut = shape({
  signal: id,
  driverEnd: u32,
  audibleEnd: u32,
  reason: choice("driver separated", "energy exhausted"),
});
const recipe = shape({
  profile,
  cuts: list(cut),
  readings: shape({ rules: reading, Workshop: reading, Index: reading, presentation: reading }),
  evidence,
  packet: choice("C2.v1"),
  version: choice(1),
  identity: shape({ noun: label, alias: label, sound: label, visible: label }),
  sense: shortId,
  form: id,
  operations,
  dimensionsMm: tuple(id, id),
  hulls: list(hull, 1),
  sockets: list(socket),
  massG: id,
  material: label,
  channelMask: u32,
  needs: list(label),
  actuators: list(label),
  exclusions: list(label),
  actions: list(id),
  rig: list(id),
  basePart: id,
  baseCue: id,
  stamps: integer(0, 255),
  effects: list(effect, 0, 4),
  views: shape({ rules: view, Workshop: view, Index: view, presentation: view }),
  signals: list(signal),
  attacks: list(id),
  marks: list(id),
  mutedMarks: list(id),
});
export type RecipePacket = Parsed<typeof recipe>;
export type CueSignal = Parsed<typeof signal>;

function geometry(p: RecipePacket) {
  const [width, height] = p.dimensionsMm;
  for (const {
    boundsMm: [left, bottom, right, top],
  } of p.hulls) {
    requireThat(
      left < right &&
        bottom < top &&
        Math.max(-left, right) * 2 <= width &&
        Math.max(-bottom, top) * 2 <= height,
      "recipe",
      "hull envelope",
    );
  }
  for (const {
    pointMm: [x, y],
  } of p.sockets) {
    requireThat(Math.abs(x) * 2 <= width && Math.abs(y) * 2 <= height, "recipe", "socket envelope");
  }
  requireThat(unique(p.sockets.map((s) => s.role)), "recipe", "ambiguous socket");
}

export function resolvedTraits(p: RecipePacket, key: RecipePacket["operations"]) {
  const { base, changes } = p.profile;
  const deltas = new Map(changes.map(([operation, ...values]) => [operation, values]));
  requireThat(deltas.size === changes.length && p.stamps === 1, "recipe", "profile");
  const values = [...base];
  for (const [operation, amount] of key) {
    const contribution = deltas.get(operation);
    requireThat(contribution, "recipe", "operation profile");
    for (const [index, value] of contribution.entries()) {
      const delta = value * amount;
      requireThat(Number.isSafeInteger(delta), "range", "contribution");
      values[index] = u32(values[index] + delta, "resolved trait");
    }
  }
  return values;
}
function checkResolution(p: RecipePacket) {
  const { probeMm } = p.profile;
  const values = resolvedTraits(p, p.operations);
  const width = values[0];
  const left = Math.min(...p.hulls.map((h) => h.boundsMm[0]));
  const right = Math.max(...p.hulls.map((h) => h.boundsMm[2]));
  requireThat(width === p.dimensionsMm[0] && width === right - left, "recipe", "resolved width");
  const supports = p.hulls.some((h) => probeMm >= h.boundsMm[0] && probeMm <= h.boundsMm[2]);
  const parts = [p.basePart, ...p.effects.map((e) => e.part)];
  const cues = [p.baseCue, ...p.effects.map((e) => e.cue)];
  for (const { resolved, supports: reported } of Object.values(p.readings)) {
    requireThat(
      values.every((value, n) => resolved[n] === value) &&
        same(resolved[4], parts) &&
        same(resolved[5], cues) &&
        supports === reported,
      "recipe",
      "consumer observation",
    );
  }
}

/** The drop policy is scoped to a material pair and channel. All original
 * contacts, including shed attacks, keep their permanent visual evidence. */
function readCues(p: RecipePacket) {
  const signals = p.signals.map((s) => s.id);
  requireThat(
    unique(signals) && same(p.marks, signals) && same(p.mutedMarks, signals),
    "signal",
    "contact identity",
  );
  const tails = new Map(p.signals.map((s) => [s.id, s]));
  requireThat(unique(p.cuts.map((c) => c.signal)), "signal", "duplicate interruption");
  for (const c of p.cuts) {
    const s = tails.get(c.signal);
    requireThat(
      s &&
        c.driverEnd > s.onset &&
        c.driverEnd <= s.end &&
        c.audibleEnd === Math.min(s.end, c.driverEnd),
      "signal",
      "driver cutoff",
    );
  }
  const attacks: number[] = [];
  const lastOnset = new Map<string, number>();
  const lastSound = new Map<string, number>();
  for (const s of p.signals) {
    requireThat(
      s.end > s.onset && s.contributors.length > 0 && unique(s.contributors),
      "signal",
      "interval or cause",
    );
    requireThat(s.onset >= (lastOnset.get(s.channel) ?? 0), "signal", "channel order");
    lastOnset.set(s.channel, s.onset);
    if (s.signal === "score" || s.signal === "taught")
      requireThat(s.pitch !== null, "signal", "pitch");
    if (s.signal === "chatter") {
      requireThat(s.pitch === null, "signal", "material pitch");
      const key = `${s.emitter}/${s.receiver}/${s.channel}`;
      const previous = lastSound.get(key);
      if (previous !== undefined) {
        requireThat(s.onset >= previous, "signal", "chatter order");
        if (s.onset - previous < 6) continue;
      }
      lastSound.set(key, s.onset);
    }
    attacks.push(s.id);
  }
  requireThat(same(p.attacks, attacks), "signal", "attack order");
}

export function readRecipe(value: unknown): RecipePacket {
  const p = recipe(value, "C2");
  geometry(p);
  requireThat(unique(p.actions) && unique(p.rig), "recipe", "duplicate action or rig layer");
  const ids = p.operations.map(([id]) => id);
  requireThat(
    unique(ids) &&
      same(
        ids,
        p.effects.map((e) => e.operation),
      ),
    "recipe",
    "operation identity",
  );
  requireThat(
    p.effects.every((e) => e.visible.trim().length > 0),
    "recipe",
    "missing effect",
  );
  for (const view of Object.values(p.views))
    requireThat(same(view, ids), "recipe", "operation projection");
  checkResolution(p);
  readCues(p);
  return p;
}
