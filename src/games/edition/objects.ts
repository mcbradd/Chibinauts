import type { Material } from "./words";
import type { Prop } from "./river";
import type R from "@dimforge/rapier2d-deterministic-compat";

export const signals = ["wind", "heat", "water", "charge", "sound", "metal"] as const;
export const effects = ["lift", "glide", "brake", "east", "west", "drop"] as const;
type Signal = (typeof signals)[number];
type Effect = (typeof effects)[number];
export const stimuli = {
  runner: "near",
  fan: "wind",
  fire: "heat",
  water: "water",
  battery: "charge",
  bell: "sound",
  "steel ball": "metal",
} as const;
type Rule = [string, Signal, Effect];
export type Definition = {
  material: Material;
  w: number;
  h: number;
  color: string;
  idle: string;
  active: string;
  rules: Rule[];
  tests: Rule[];
};

export function objectSpec(data: unknown): Definition {
  if (!Array.isArray(data) || data.length !== 8) throw Error("Expected eight fields");
  const [material, w, h, color, idle, active, rules, tests] = data;
  if (!["wood", "metal", "stone", "glass", "fabric", "ice"].includes(material))
    throw Error("Unknown material");
  if (!Number.isInteger(w) || w < 32 || w > 168 || !Number.isInteger(h) || h < 24 || h > 112)
    throw Error("Width 32–168, height 24–112");
  if (typeof color !== "string" || !/^#[0-9a-f]{6}$/.test(color))
    throw Error("Use lowercase hex color");
  for (const frame of [idle, active]) {
    if (
      typeof frame !== "string" ||
      !/^[.ox+]{8}(\/[.ox+]{8}){7}$/.test(frame) ||
      !frame.includes("x") ||
      !frame.includes("o") ||
      frame.replace(/[./]/g, "").length < 16
    )
      throw Error("Draw two 8 by 8 frames with . o x +");
  }
  if (idle === active) throw Error("Show the response in frame two");
  for (const list of [rules, tests]) {
    if (!Array.isArray(list) || list.length < 2 || list.length > 7)
      throw Error("Need 2–7 rules and matching cases");
    const seen = new Set<string>();
    for (const r of list) {
      if (
        !Array.isArray(r) ||
        r.length !== 3 ||
        typeof r[0] !== "string" ||
        !(list === tests
          ? Object.hasOwn(stimuli, r[0]) || /^[a-z]+(?: [a-z]+){0,2}$/.test(r[0])
          : r[0] === "near" ||
            signals.includes(r[0] as Signal) ||
            /^noun:[a-z]+(?: [a-z]+){0,2}$/.test(r[0])) ||
        !signals.includes(r[1]) ||
        !effects.includes(r[2]) ||
        seen.has(r[0])
      )
        throw Error("Invalid or duplicate trigger");
      seen.add(r[0]);
    }
    if (!seen.has(list === rules ? "near" : "runner"))
      throw Error("Include the racer proximity rule");
  }
  if (new Set(rules.map((r: Rule) => r[2])).size < 2) throw Error("Show two different responses");
  return { material, w, h, color, idle, active, rules, tests };
}

// Start fresh each tick. Only external stimuli seed a chain. Each rule can
// fire once, even in feedback loops. Apply forces after the signal graph settles.
type Body = R.RigidBody;
function close(a: Body, b: Body, radius: number) {
  const p = a.translation(),
    q = b.translation();
  return (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= radius ** 2;
}
export function react(props: readonly Prop[], runners: readonly Body[]) {
  if (!props.some((p) => p.objectSpec)) return;
  const nodes = props.filter((p) => p.objectSpec);

  const fields = new Map<Prop, Rule[]>();
  for (const p of nodes) {
    p.reacting = false;
    if (p.broken || p.sleeping || p.switchedOff) continue;
    const inputs = new Set<string>();
    if (runners.some((r) => close(p.body, r, 110))) inputs.add("near");
    for (const q of props) {
      if (q === p || !close(p.body, q.body, 150)) continue;
      inputs.add("noun:" + q.word);
      if (q.metal) inputs.add("metal");
      if (q.burning || q.flame) inputs.add("heat");
      if (q.airflow) inputs.add("wind");
      if (q.wet || q.waterDrop || q.rain) inputs.add("water");
      if (q.powerSource || q.energized) inputs.add("charge");
      if (q.noise) inputs.add("sound");
    }
    fields.set(
      p,
      p.objectSpec!.rules.filter(([when]) => inputs.has(when)),
    );
  }
  const queue = Array.from(fields, ([p, rules]) => rules.map((rule) => ({ p, rule }))).flat();
  for (const { p, rule } of queue) {
    p.reacting = true;
    for (const [q, fired] of fields) {
      if (q === p || !close(p.body, q.body, 150)) continue;
      const next = q.objectSpec!.rules.find(([when]) => when === rule[1]);
      if (next && !fired.includes(next)) {
        fired.push(next);
        queue.push({ p: q, rule: next });
      }
    }
  }
  for (const body of [...runners, ...props.filter((p) => !p.fixed).map((p) => p.body)]) {
    if (!body.isDynamic()) continue;
    const applied = new Set<Effect>();
    for (const [p, fired] of fields) {
      if (!fired.length || body === p.body || !close(body, p.body, 110)) continue;
      // Later rules override earlier ones on this object.
      const last = p.objectSpec!.rules.findLast((r) => fired.includes(r))!;
      applied.add(last[2]);
    }
    if (!applied.size) continue;
    const v = body.linvel();
    const drift = Number(applied.has("east")) - Number(applied.has("west"));
    const push = Number(applied.has("drop")) - Number(applied.has("lift"));
    const x = (applied.has("brake") ? v.x * 0.4 : v.x) + drift * 110;
    const y =
      push < 0
        ? Math.min(v.y, -350)
        : push > 0
          ? Math.max(v.y, 280)
          : applied.has("glide")
            ? Math.min(v.y, 65)
            : v.y;
    body.setLinvel({ x: Math.max(-600, Math.min(600, x)), y }, true);
  }
  return fields;
}
