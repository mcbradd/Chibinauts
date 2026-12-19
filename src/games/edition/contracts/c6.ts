import { canonical, fingerprint, snapshot } from "./bytes.ts";
import {
  choice,
  evidence,
  fare,
  flag,
  hash,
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
  warningAt: u32,
  uncertainty: u32,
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
// A bounded snapshot of the directed roads open to this seat. Services
// belong to sites. The order cannot declare its own arrival or waiver.
const site = shape({
  id: label,
  name: label,
  district: label,
  mark: choice("Gear", "Leaf", "Sail"),
  service: choice("none", "Switch", "Workshop", "Dispatch", "Depot", "flag", "floor"),
});
const lane = shape({
  from: label,
  to: label,
  steps: integer(1, 2),
  toll: integer(0, 1),
  waived: flag,
});
// An authorized list of concrete offers. Labels can be localized,
// so use the action kind and the site's service to resolve legality.
const action = shape({
  site: label,
  kind: choice("Set", "Keep", "Workshop", "Dispatch"),
  target: id,
  generation: id,
  offer: label,
  condition: label,
  forecast: label,
  goal: label,
  threat: label,
});
const atlas = shape({
  actions: list(action, 1),
  words: shape({ timeout: label, expiry: label, none: label, flag: label }),
  board: label,
  origin: label,
  sites: list(site, 2, 64),
  lanes: list(lane, 1),
  free: list(label, 2, 5),
});
const decision = shape({
  atlas,
  atlasDigest: hash,
  evidence,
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
function checkAction(p: DecisionPacket, sites: Map<string, Parsed<typeof site>>) {
  const { atlas, view, quote } = p;
  const labels = new Set<string>();
  const versions = new Map<number, number>();
  for (const a of atlas.actions) {
    const service = a.kind === "Set" || a.kind === "Keep" ? "Switch" : a.kind;
    const labelKey = canonical([a.site, a.offer]);
    requireThat(
      sites.get(a.site)?.service === service &&
        !labels.has(labelKey) &&
        (!versions.has(a.target) || versions.get(a.target) === a.generation),
      "quote",
      "action inventory",
    );
    labels.add(labelKey);
    versions.set(a.target, a.generation);
  }
  const destination = quote.route.at(-1);
  const selected = atlas.actions.find((a) => a.site === destination && a.offer === quote.offer);
  requireThat(
    selected &&
      selected.target === quote.target &&
      selected.generation === quote.generation &&
      selected.condition === quote.condition &&
      selected.forecast === view.forecast &&
      selected.goal === view.goal &&
      selected.threat === view.threat &&
      view.scrollKey === destination,
    "quote",
    "offered action",
  );
}

// The authority publishes the locale's field order and punctuation. All
// values come from the checked route, including the origin and zero price.
function render(pattern: string, values: Record<string, string>) {
  const missing = new Set(Object.keys(values));
  const result = pattern.replace(/\{([^{}]+)\}/g, (_, key: string) => {
    requireThat(missing.delete(key), "fallback", "unknown or repeated label field");
    return values[key];
  });
  requireThat(
    !missing.size && !/[{}]/.test(pattern.replace(/\{[^{}]+\}/g, "")),
    "fallback",
    "incomplete label",
  );
  return result;
}

function checkRoads(p: DecisionPacket) {
  const { atlas: a, quote: q, fallback: f } = p;
  const sites = new Map(a.sites.map((s) => [s.id, s]));
  const key = (from: string, to: string) => canonical([from, to]);
  const legs = new Map(a.lanes.map((l) => [key(l.from, l.to), l]));
  requireThat(
    sites.size === a.sites.length &&
      sites.has(a.origin) &&
      legs.size === a.lanes.length &&
      a.lanes.every(
        (l) =>
          l.from !== l.to && sites.has(l.from) && sites.has(l.to) && (!l.waived || l.toll === 1),
      ),
    "quote",
    "survey",
  );
  checkAction(p, sites);
  function check(r: Terms | Parsed<typeof fallback>, code: "quote" | "fallback") {
    const path = r.route;
    requireThat(path[0] === a.origin && path.length > 1 && unique(path), code, "movement");
    let steps = 0,
      tolls = 0,
      waivers = 0;
    for (let i = 1; i < path.length; i++) {
      const link = legs.get(key(path[i - 1], path[i]));
      requireThat(link, code, "unavailable road");
      steps += link.steps;
      tolls += link.toll;
      if (link.waived) waivers++;
    }
    const destination = sites.get(path[path.length - 1]);
    requireThat(
      destination &&
        destination.name === r.arrival &&
        destination.mark === r.mark &&
        destination.district === r.district,
      code,
      "site",
    );
    const extra = Math.max(0, steps - (p.view.role === "maker" ? 3 : 1));
    requireThat(
      r.addedSteps === extra &&
        r.tolls === tolls &&
        waivers <= 1 &&
        r.priceFare === extra + tolls - waivers,
      code,
      "travel cost",
    );
    const service = destination.service;
    const automatic = service === "flag" || service === "Depot" ? [service] : [];
    const floors = path.filter((s) => sites.get(s)?.service === "floor");
    requireThat(
      same(r.automaticEvents, automatic) && same(r.floorTouches, floors),
      code,
      "services",
    );
    if ("waivers" in r) {
      requireThat(
        waivers === r.waivers && ["Switch", "Workshop", "Dispatch"].includes(service),
        code,
        "optional action",
      );
    } else {
      requireThat(
        r.board === a.board &&
          same(a.free, path) &&
          steps === r.steps &&
          a.words.flag !== a.words.none &&
          r.claim === (service === "flag" ? a.words.flag : a.words.none),
        code,
        "published move",
      );
    }
  }
  check(q, "quote");
  check(f, "fallback");
}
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
  const { words, sites, origin } = p.atlas;
  const start = sites.find((s) => s.id === origin);
  const common = { arrival: f.arrival, mark: f.mark, claim: f.claim };
  requireThat(
    start &&
      e.public === render(words.expiry, common) &&
      v.timeout ===
        render(words.timeout, { ...common, origin: start.name, price: String(f.priceFare) }),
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
    e.open === e.warningAt + 30 &&
      e.open + 30 + e.uncertainty <= e.close &&
      e.close <= 90 &&
      e.dispatches === 1 &&
      e.fresh >= e.open &&
      e.fresh <= e.close &&
      (!e.heldAtOpen || (e.release >= e.open && e.release < e.fresh)) &&
      (!e.force || (!e.revoked && !e.missingClosure)),
    "focus",
    "release",
  );
}
export async function readDecision(value: unknown): Promise<DecisionPacket> {
  const p = decision(value, "C6");
  requireThat((await fingerprint(p.atlas)) === p.atlasDigest, "integrity", "survey");
  checkRoads(p);
  checkQuote(p);
  checkFallback(p);
  checkSwitch(p);
  checkOutcomes(p);
  checkExit(p);
  return p;
}

/** Compare the checked route with the authorized survey supplied by the
 * board owner. A replacement's own checksum is not an authorization. */
export async function verifyDecision(value: unknown, trustedAtlasDigest: string) {
  const p = await readDecision(snapshot(value));
  requireThat(p.atlasDigest === trustedAtlasDigest, "authority", "survey");
  return p;
}
