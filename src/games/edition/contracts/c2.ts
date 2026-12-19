import {
  bounds,
  choice,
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
  signal: choice("score", "chatter", "warning", "action"),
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
const recipe = shape({
  packet: choice("C2.v1"),
  version: choice(1),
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

/** The drop policy is scoped to a material pair and channel. All original
 * contacts, including shed attacks, keep their permanent visual evidence. */
function readCues(p: RecipePacket) {
  const signals = p.signals.map((s) => s.id);
  requireThat(
    unique(signals) && same(p.marks, signals) && same(p.mutedMarks, signals),
    "signal",
    "contact identity",
  );
  const attacks: number[] = [];
  const lastSound = new Map<string, number>();
  for (const s of p.signals) {
    requireThat(
      s.end > s.onset && s.contributors.length > 0 && unique(s.contributors),
      "signal",
      "interval or cause",
    );
    if (s.signal === "score") requireThat(s.pitch !== null, "signal", "pitch");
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
  readCues(p);
  return p;
}
