import { canonical } from "./bytes.ts";
import {
  choice,
  fare,
  flag,
  id,
  integer,
  label,
  list,
  mask,
  nullable,
  type Parsed,
  requireThat,
  same,
  seat,
  shape,
  signed,
  text,
  u32,
  unique,
} from "./validation.ts";

const device = choice("keys", "mouse", "touch", "pad");
const view = shape({
  seat,
  maker: seat,
  role: choice("scout", "maker"),
  phase: choice("Orders"),
  phaseRevision: id,
  clock: choice("running"),
  goal: label,
  inventoryFare: fare,
  publicClaims: list(label),
  forecast: label,
  threat: label,
  focus: label,
  neighbors: list(label, 1),
  returnStack: list(label, 1),
  scrollKey: label,
  device,
  held: list(label),
  inputRevision: id,
  timeout: label,
  optionalProse: flag,
});
const route = {
  route: list(label, 1, 5),
  tolls: fare,
  addedSteps: integer(0, 1),
  priceFare: fare,
  arrival: label,
  district: label,
  mark: label,
  offer: nullable(label),
  floorTouches: list(label),
  automaticEvents: list(label),
};
const terms = {
  ...route,
  before: fare,
  after: fare,
  deadline: u32,
  revision: id,
  waivers: integer(0, 1),
  condition: nullable(label),
};
const quote = shape({
  ...terms,
  owner: seat,
  action: choice("Lock"),
  binding: id,
  target: id,
  generation: id,
});
const draft = choice("retained locally");
const travelOnly = shape({ ...terms, draft, locked: flag, next: choice("Lock"), spent: fare });
const refusal = shape({
  reason: text,
  recovery: text,
  draft,
  editable: flag,
  debit: fare,
  reserved: fare,
  claim: nullable(label),
  vote: nullable(label),
});
const freeRoute = { ...route, claim: label, steps: integer(0, 3) };
const fallback = shape({ ...freeRoute, published: choice("before input"), board: label });
const expired = shape({
  ...freeRoute,
  action: choice("Travel", "Hold"),
  reason: choice("timeout"),
  at: u32,
  submittedWord: flag,
  unfinishedWord: draft,
  reserved: fare,
  spent: fare,
  remainingFare: fare,
  public: label,
});

const binding = shape({ binding: id, price: fare, target: id, revision: id });
const controls = shape({
  previous: device,
  current: device,
  action: choice("send", "await original"),
  sends: u32,
  guard: nullable(u32),
  release: nullable(u32),
  navigate: nullable(u32),
  ready: u32,
  paint: u32,
  armed: nullable(u32),
  execution: nullable(u32),
  ack: nullable(u32),
  fresh: flag,
  held: flag,
  presented: binding,
  actual: binding,
});
const outcome = shape({
  request: id,
  state: choice("pending", "locked", "paid"),
  delta: signed,
  reserved: fare,
});
const exit = shape({
  revision: id,
  nextRevision: id,
  composing: flag,
  lateCallbacks: u32,
  applied: flag,
  heldAtOpen: flag,
  open: u32,
  close: u32,
  release: u32,
  fresh: u32,
  revoked: flag,
  force: flag,
  missingClosure: flag,
  dispatches: u32,
  restoredFocus: label,
});
const decision = shape({
  packet: choice("C6.v1"),
  view,
  quote,
  travelOnly,
  refusal,
  fallback,
  expired,
  controls,
  outcomes: list(outcome),
  retryDelta: signed,
  publicBeforeReveal: shape({ sealedMask: mask }),
  exit,
});
export type DecisionPacket = Parsed<typeof decision>;
export type Terms = Parsed<typeof quote>;

const marks = ["Gear", "Leaf", "Sail"];
function checkQuote(p: DecisionPacket) {
  const { view: v, quote: q, travelOnly: t, refusal: r } = p;
  const steps = v.role === "maker" ? 3 : 1;
  requireThat(
    (v.seat === v.maker) === (v.role === "maker") &&
      q.owner === v.seat &&
      q.deadline === 899 &&
      q.before === v.inventoryFare &&
      marks.includes(q.mark) &&
      unique(q.route) &&
      q.route.length <= steps + q.addedSteps + 1 &&
      (v.role === "scout" || q.route.length > 1),
    "quote",
    "Orders",
  );
  requireThat(
    q.waivers <= q.tolls &&
      q.tolls <= q.route.length - 1 &&
      q.priceFare === q.tolls - q.waivers + q.addedSteps &&
      q.after === q.before - q.priceFare,
    "quote",
    "price",
  );
  requireThat(
    q.offer !== null &&
      q.condition !== null &&
      r.reason.trim() &&
      r.recovery.trim() &&
      r.editable &&
      !r.reserved &&
      !r.debit &&
      !r.claim &&
      !r.vote,
    "quote",
    "refusal",
  );
  // Removing the optional offer does not change the journey or its cost.
  requireThat(
    t.offer === null &&
      t.condition === null &&
      !t.locked &&
      !t.spent &&
      t.revision > q.revision &&
      same(t.route, q.route) &&
      same(t.floorTouches, q.floorTouches) &&
      same(t.automaticEvents, q.automaticEvents),
    "quote",
    "Travel only",
  );
  for (const key of [
    "tolls",
    "waivers",
    "addedSteps",
    "priceFare",
    "before",
    "after",
    "deadline",
    "arrival",
    "district",
    "mark",
  ] as const)
    requireThat(q[key] === t[key], "quote", key);
}
function checkFallback(p: DecisionPacket) {
  const { fallback: f, expired: e, view: v, quote: q } = p;
  requireThat(
    unique(f.route) &&
      f.route[0] === q.route[0] &&
      f.route.length > 1 &&
      f.steps >= f.route.length - 1 &&
      f.steps <= (v.role === "maker" ? 3 : 1) &&
      !f.addedSteps &&
      !f.priceFare &&
      !f.offer &&
      marks.includes(f.mark),
    "fallback",
    "free move",
  );
  for (const key of [
    "tolls",
    "addedSteps",
    "priceFare",
    "arrival",
    "district",
    "mark",
    "offer",
    "claim",
    "steps",
  ] as const)
    requireThat(f[key] === e[key], "fallback", key);
  requireThat(
    e.at === q.deadline + 1 &&
      e.action === "Travel" &&
      !e.submittedWord &&
      !e.reserved &&
      !e.spent &&
      e.remainingFare === q.before &&
      same(f.route, e.route) &&
      same(f.floorTouches, e.floorTouches) &&
      same(f.automaticEvents, e.automaticEvents),
    "fallback",
    "timeout",
  );
  requireThat(
    [f.arrival, f.mark, f.claim].every((s) => e.public.includes(s) && v.timeout.includes(s)),
    "fallback",
    "forecast",
  );
}
function checkSwitch(p: DecisionPacket) {
  const { controls: c, quote: q, travelOnly: t, view: v } = p;
  const { presented: b, actual: a } = c;
  requireThat(
    c.previous === v.device &&
      c.current !== c.previous &&
      b.binding === q.binding &&
      b.target === q.target &&
      b.price === t.priceFare &&
      b.revision === t.revision &&
      canonical(a) === canonical(b),
    "decision",
    "review",
  );
  const navigation = c.navigate !== null;
  requireThat(
    navigation
      ? c.guard === null &&
          c.release === null &&
          c.navigate !== null &&
          c.navigate >= c.ready &&
          c.paint >= c.navigate
      : c.guard !== null &&
          c.release !== null &&
          c.guard >= c.ready &&
          c.release > c.guard &&
          c.paint >= c.guard,
    "decision",
    "switch",
  );
  // These are ordered observations. Only the authority can establish ingress.
  if (c.action === "send") {
    requireThat(
      c.sends === 1 &&
        c.fresh &&
        !c.held &&
        c.armed !== null &&
        c.execution !== null &&
        c.ack !== null &&
        c.armed >= c.paint &&
        (c.release === null || c.armed > c.release) &&
        c.execution >= c.armed &&
        c.execution <= t.deadline &&
        c.ack >= c.execution,
      "decision",
      "confirmation",
    );
  } else
    requireThat(
      !c.sends && c.armed === null && c.execution === null && c.ack === null,
      "decision",
      "pending",
    );
}
function checkOutcomes(p: DecisionPacket) {
  const { outcomes: rows, travelOnly: t } = p;
  const [pending, locked, paid] = rows;
  requireThat(
    rows.length === 3 &&
      pending.state === "pending" &&
      locked.state === "locked" &&
      paid.state === "paid" &&
      rows.every((o) => o.request === pending.request),
    "decision",
    "request",
  );
  requireThat(
    !pending.delta &&
      !pending.reserved &&
      !locked.delta &&
      locked.reserved === t.priceFare &&
      !paid.reserved &&
      paid.delta === -t.priceFare &&
      !p.retryDelta &&
      (p.publicBeforeReveal.sealedMask & (1 << (p.view.seat - 1))) !== 0,
    "decision",
    "settlement",
  );
}
function checkExit(p: DecisionPacket) {
  const { exit: e, view: v } = p;
  requireThat(
    e.nextRevision > e.revision &&
      e.revision === v.inputRevision &&
      e.restoredFocus === v.returnStack.at(-1) &&
      !e.lateCallbacks &&
      !e.applied,
    "focus",
    "composition",
  );
  requireThat(
    e.dispatches === 1 &&
      e.fresh >= e.open &&
      e.fresh <= e.close &&
      (!e.heldAtOpen || (e.release >= e.open && e.release < e.fresh)) &&
      (!e.force || (!e.revoked && !e.missingClosure)),
    "focus",
    "release",
  );
}
export function readDecision(value: unknown): DecisionPacket {
  const p = decision(value, "C6");
  checkQuote(p);
  checkFallback(p);
  checkSwitch(p);
  checkOutcomes(p);
  checkExit(p);
  return p;
}
