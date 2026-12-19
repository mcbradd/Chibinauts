import { bytesOf, canonical, fingerprint, packetLimits, sha256, snapshot } from "./bytes.ts";
import { operations, resolvedTraits } from "./c2.ts";
import { readSimulation } from "./c4.ts";
import type { Packet } from "./index.ts";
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

function witnesses(packets: Map<string, Packet>) {
  const C1 = packets.get("C1"),
    C2 = packets.get("C2"),
    C3 = packets.get("C3"),
    C4 = packets.get("C4"),
    C5 = packets.get("C5"),
    C6 = packets.get("C6");
  const bell = packets.get("bell"),
    command = packets.get("command"),
    snapshot = packets.get("snapshot"),
    lock = packets.get("lock"),
    save = packets.get("save");
  requireThat(
    C1?.packet === "C1.v1" &&
      C2?.packet === "C2.v1" &&
      C3?.packet === "C3.v1" &&
      C6?.packet === "C6.v1",
    "manifest",
    "family",
  );
  requireThat(
    C4?.packet === "C4.v1" &&
      C4.kind === "transfer" &&
      bell?.packet === "C4.v1" &&
      bell.kind === "bell" &&
      command?.packet === "C4.v1" &&
      command.kind === "command" &&
      snapshot?.packet === "C4.v1" &&
      snapshot.kind === "snapshot",
    "manifest",
    "simulation variants",
  );
  requireThat(
    C5?.packet === "C5.v1" &&
      C5.kind === "stop" &&
      lock?.packet === "C5.v1" &&
      lock.kind === "lock" &&
      save?.packet === "C5.v1" &&
      save.kind === "save",
    "manifest",
    "authority variants",
  );
  return { C1, C2, C3, C4, C5, C6, bell, command, snapshot, lock, save };
}
type Witnesses = ReturnType<typeof witnesses>;
function agree(field: string, a: unknown, ...rest: unknown[]) {
  const first = canonical(a);
  requireThat(
    rest.every((b) => canonical(b) === first),
    "manifest",
    field,
  );
}

// Match each producer field. Extra fields in the receiving representation
// (e.g. impulse or optional prose) retain their own validation rules.
function includesFacts(field: string, observed: unknown, source: unknown) {
  if (source !== null && typeof source === "object" && !Array.isArray(source)) {
    for (const [key, value] of Object.entries(source))
      includesFacts(`${field}.${key}`, project(observed, key), value);
  } else agree(field, observed, source);
}
function rows(value: unknown): unknown[] {
  requireThat(Array.isArray(value), "manifest", "source rows");
  return value;
}
function checkTravel(get: GetSource, p: Witnesses["C3"]) {
  const atlas = (path: string) => get("C3.Atlas", path);
  const habitat = (path: string) => get("C3.Habitat", path);
  const trip = (name: string) => habitat(`input.trip.${name}`);
  const ledger = (name: string) => atlas(`expected.ledger.${name}`);
  const arrival = (name: string) => habitat(`expected.arrival.${name}`);
  const receiver = (name: string) => get("C3.Receiver", `expected.settlement.${name}`);
  const result = (name: string) => habitat(`expected.verdict.${name}`);
  const { orders, verdict, opening: o } = p;
  agree("starts", p.originalStarts, habitat("input.starts"));
  agree("contest", p.contest, trip("contest"));
  agree(
    "position",
    orders.map((order) => order.origin),
    trip("positions"),
  );
  agree(
    "return",
    orders.map((order) => order.endpoint),
    habitat("expected.opening.returnTo"),
  );
  agree(
    "starting fares",
    orders.map((order) => order.fares),
    trip("fares"),
    atlas("input.ledger.fares"),
  );
  const legs = orders.map((order) => order.legs.map((leg) => [leg.lane, leg.direction]));
  agree("paid legs", legs, trip("legs"));
  const laneTable = rows(atlas("input.lanes"));
  for (const l of p.lanes) {
    const lane = laneTable.find((row) => project(row, "0") === l.id);
    agree("directed Atlas lane", [l.id, l.from, l.to, l.steps, l.toll, Number(l.oneWay)], lane);
  }
  const names = list(label, 6, 6)(atlas("input.ledger.orders"), "orders");
  for (const [i, name] of names.entries()) {
    agree(
      "original route",
      { origin: orders[i].origin, legs: legs[i] },
      atlas(`input.routes.${name}`),
    );
  }
  agree(
    "marks",
    orders.map((order) => order.mark),
    trip("marks"),
    atlas("input.ledger.votes"),
  );
  agree("prior cargo", p.cargo, atlas("input.ledger.cargo"));
  agree("prior override", p.previous, atlas("input.ledger.previous"));
  agree("base", p.base, trip("base"), atlas("input.ledger.base"));
  const bids = orders
    .filter((order) => order.claim && order.claim !== "flag")
    .map((order) => [order.seat, order.claim]);
  agree("offers", bids, trip("offers"), atlas("input.ledger.offers"));
  agree("supply", p.votes, ledger("totals"), arrival("votes"), receiver("totals"));
  agree("winner", p.winner, ledger("winner"), receiver("kit"));
  agree(
    "reserve",
    orders.map((order) => order.reserved),
    ledger("reserved"),
  );
  agree(
    "debit",
    orders.map((order) => order.debit),
    ledger("debits"),
    receiver("paid"),
  );
  agree(
    "paid",
    orders.map((order) => order.after),
    ledger("paid"),
    arrival("paid"),
  );
  agree("played", p.played, ledger("played"), arrival("played"), receiver("played"));
  agree("pending", p.pending, ledger("pending"));
  agree(
    "pending owner and family",
    p.pending && [p.pending.seat, p.pending.family],
    arrival("pending"),
    receiver("pending"),
  );
  agree("receipt history", p.receipts, ledger("effects"));
  agree("finish", verdict.finishMask, trip("finishMask"), atlas("input.ledger.finishMask"));
  agree("boom", verdict.value, trip("boom"));
  agree("active", verdict.active, result("active"));
  agree("delta", verdict.delta, ledger("delta"));
  agree("successor", verdict.base, result("successor"), ledger("result"), receiver("base"));
  agree("next", verdict.next, result("next"));
  for (const key of ["scores", "fares"] as const)
    agree(key, verdict[key], ledger(key), result(key), receiver(key));
  agree("landing", o.site, arrival("landing"));
  agree("plate", o.plate, ledger("plate"), receiver("plate"));
  agree("selected opening", o.pair, receiver("start"));
  // Habitat's content digest covers its own level representation. Compare
  // the represented facts, not its digest to a differently shaped envelope.
  const {
    world,
    plate,
    encounter,
    kit,
    pair,
    seed,
    streams,
    terrainMm,
    volumesMm,
    gates,
    road,
    bodies,
    dependencies,
    gauge,
    revision,
    edits,
  } = o;
  agree(
    "level",
    {
      key: [world, plate, encounter, kit, pair],
      seed,
      streams,
      terrain: terrainMm,
      volumes: Object.fromEntries(volumesMm),
      gates,
      road,
      bodies,
      dependencies,
      gauge,
      revision,
      edits,
    },
    habitat("input.level"),
  );
  const { probe } = p;
  // These are the paired scale and charged-front exercises, separate
  // from the Estuary trip above. No shared clock or site ID is implied.
  const { lift, power } = p;
  agree(
    "traffic punches",
    lift.punches,
    habitat("expected.punches.1"),
    atlas("expected.line.1.punches"),
  );
  agree(
    "occupants",
    lift.occupants,
    habitat("expected.occupants.1"),
    atlas("expected.line.1.occupants"),
  );
  agree(
    "weighing loads",
    lift.loads,
    rows(get("C3.Cartographer", "expected.line.1.loads")).slice(2, 4),
  );
  agree("previous high floor", lift.old, atlas("expected.line.0.high"));
  agree("next high floor", lift.next, atlas("expected.line.1.high"));
  agree("bit order", power.bits, habitat("input.bits"));
  for (const field of ["front", "reserve", "enabled", "fresh"] as const)
    agree(field, power[field], atlas(`expected.power.1.${field}`));
  const branches = rows(get("C3.Survey", "expected.branches.0"));
  agree("comparison paths", probe.branches.length, branches.length);
  for (const [i, b] of probe.branches.entries()) {
    const expected = branches[i];
    agree(
      "comparison path",
      b.legs,
      rows(get("C3.Survey", `input.pairs.0.paths.${i}.legs`)).map((leg) => project(leg, "0")),
    );
    agree("passages", b.pass, project(expected, "passages"));
    agree("shared departure", b.views, project(expected, "views"));
    agree("common landing", probe.endpoint, project(expected, "site"));
    agree("endpoint service", probe.service, project(expected, "service"));
    agree("before", probe.before, project(expected, "before"));
  }
}

function checkSimulation(get: GetSource, { C4: t, command, snapshot, bell }: Witnesses) {
  const session = (path: string) => get("C4.Session", path);
  agree("target", session("input.command"), t.command);
  // The motion witness changes only the tagged intent. It does not invent
  // a new binding, sequence number or admission time.
  const { intent: stamp, ...sent } = t.command;
  const { intent: motion, ...header } = command.command;
  requireThat(stamp.kind === "stamp" && motion.kind === "motion", "manifest", "command variants");
  agree("motion header", header, sent);
  agree("binding seat", t.bindingSeat, session("input.seatFromBinding"));
  agree("original disposition", t.receipt, session("expected.final"));
  agree("retry", t.retry, session("expected.retry"));
  includesFacts("causal event", t.event, session("input.event"));
  agree("parents", t.requiredParents, session("input.requiredParents"));
  agree("physical signals", t.signals, session("input.signals"));
  agree("audible attacks", t.attacks, session("expected.audible"));
  agree("visible marks", t.marks, session("expected.visible"));
  includesFacts("deck", t.deck, session("input.deck"));
  agree("deck release", t.deck.releaseTick, session("expected.deck.detachAt"));
  agree("deck recovery", t.deck.recoveredAt, session("expected.deck.recoverAt"));
  agree("deck load", t.deck.stillAttached, session("expected.deck.heldAfterRecovery"));
  const mechanic = (path: string) => get("C4.Mechanic", path);
  const { warning: w } = snapshot;
  agree("frame", snapshot.frame, mechanic("expected.frame"));
  agree("ledger", snapshot.ledger, mechanic("expected.ledger"));
  includesFacts("warning", w, mechanic("input.warning"));
  agree("decision", w.D, mechanic("input.stop.D"));
  agree("lead", w.lead, mechanic("input.stop.L"));
  agree("force", w.F, mechanic("input.stop.F"), mechanic("expected.closure.force"));
  agree("visible at", w.display.at, mechanic("expected.closure.display"));
  const last = w.closure.at(-1);
  requireThat(last, "manifest", "closure");
  agree("edge", last.highWater, mechanic("expected.closure.lastEdge"));
  agree("ingress", last.ingress, mechanic("expected.closure.ingress"));
  agree("deadline", last.cutoff, mechanic("expected.closure.deadline"));
  agree("handback", w.handbackAt, mechanic("expected.handback.ordinary"));
  const trials = rows(get("C4.Mission", "input.bell.trials"));
  const index = trials.findIndex((take) => project(take, "name") === bell.take.name);
  requireThat(index >= 0, "manifest", "Bell trial");
  agree("Bell take", bell.take, trials[index]);
  agree("Bell outcome", bell.result, get("C4.Mission", `expected.bell.trials.${index}`));
}

async function checkAuthority(get: GetSource, { C5: stop, lock, save }: Witnesses) {
  const rooms = (path: string) => get("C5.Rooms", path);
  const wire = (path: string) => get("C5.Wire", path);
  agree("time origin", stop.origin, wire("input.origin"));
  for (const key of ["incident", "warning", "notice"] as const)
    agree(key, stop[key], rooms(`input.stop.${key}`), wire(`input.stop.${key}`));
  agree("mask", stop.mask, rooms("input.stop.liveMask"), wire("input.stop.mask"));
  agree("cursor", stop.cursor, rooms("input.stop.frozenCursor"), wire("input.stop.cursor"));
  agree("seal", stop.sealAt, rooms("input.stop.sealAt"), wire("input.stop.sealed"));
  agree("earlier send", stop.previousSend, rooms("input.stop.previousSend"));
  agree("last grant", stop.lastGrant, rooms("expected.stopped.oldGrant"));
  agree("occupied input", stop.occupant, rooms("input.stop.occupant"));
  for (const seat of stop.seats) {
    const original = rows(rooms("input.stop.seats")).find((r) => project(r, "seat") === seat.seat);
    const binding = rows(wire("input.stop.seats")).find((r) => project(r, "seat") === seat.seat);
    const token = label(project(original, "digest"), "private digest");
    agree("accounted seat", { ...seat, digest: token }, original);
    agree("private digest", seat.digest, await sha256(token));
    agree("binding", seat.generation, project(binding, "binding"));
    for (const field of ["ack", "highWater", "verified"] as const)
      agree(field, seat[field], project(binding, field));
  }
  const inputs = rows(rooms("input.requests"));
  const final = rows(rooms("expected.stamps"));
  const stamps = rows(wire("input.stamps"));
  const receipts = rows(wire("expected.private"));
  agree(
    "trace length",
    stop.requests.length,
    inputs.length,
    final.length,
    stamps.length,
    receipts.length,
  );
  for (const r of stop.requests) {
    // Arrival order can vary. Request IDs are unique in this transcript.
    const match = (row: unknown) => project(row, "id") === r.id && project(row, "seat") === r.seat;
    const order = inputs.find(match);
    const sent = stamps.find(match);
    const proof = receipts.find((row) => project(row, "id") === r.id);
    agree("quoted price", r.price, project(order, "price"), project(sent, "price"));
    agree("payload", r.payload, project(order, "payload"));
    agree(
      "stamp binding",
      stop.seats.find((s) => s.seat === r.seat)?.generation,
      project(order, "binding"),
    );
    includesFacts("stamp", { ...r, custody: r.custody.ingress }, final.find(match));
    agree(
      "private receipt",
      { id: r.id, custody: r.custody.ingress, final: r.at, debits: -r.delta },
      proof,
    );
  }
  // The paid route is shared. The input seat and request are local to
  // each scenario and never identify another producer's player.
  const order = (key: string) => get("C5.Decisions", `input.order.${key}`);
  const route = (key: string) => get("C5.Conductor", `input.route.${key}`);
  const preview = (key: string) => get("C6.Decisions", `expected.preview.${key}`);
  agree(
    "route",
    lock.proposed,
    order("route"),
    route("path"),
    preview("route"),
    get("C5.Decisions", "expected.requoted.route"),
    get("C5.Decisions", "expected.paid.route"),
  );
  agree(
    "fare",
    lock.fare,
    order("fare"),
    route("fare"),
    preview("price"),
    get("C5.Decisions", "expected.paid.debit"),
  );
  agree(
    "vote",
    lock.mark,
    order("mark"),
    route("mark"),
    preview("mark"),
    get("C5.Decisions", "expected.paid.vote"),
  );
  const scout = (key: string) => get("C5.Session", `input.scout.${key}`);
  const orders = (key: string) => get("C5.Session", `expected.orders.${key}`);
  agree("quoted service", lock.offer, scout("offer"));
  agree("quote revision", lock.quote, scout("quote"));
  agree("lock tick", lock.tick, scout("submitted"));
  agree("original purse", lock.balance, scout("fares"));
  agree("contested effect", lock.claim, orders("reveal.claim"));
  agree("after payment", lock.remaining, orders("reveal.fares"));
  agree("pending lock", save.partialLock, orders("pending.request"));
  const branch = (key: string) => get("C5.Session", `input.branch.${key}`);
  const replay = (key: string) => get("C5.Session", `expected.replay.${key}`);
  agree("parent", save.parent, branch("id"));
  agree("branch", save.branch, branch("successor"), replay("branch"));
  agree("host", save.host, branch("hostSeat"), replay("hostSeat"));
  agree("humans", save.humans, branch("originalHumans"));
  agree("confirmed", save.accepted, branch("confirmed"), replay("humans"));
  agree("CPU", save.cpu, replay("cpu"));
  agree("restart", save.common, replay("partial.restart"));
  agree("locks", save.locks.length, replay("partial.locks"));
  for (const key of ["tick", "remaining", "reserved"] as const)
    agree(key, save[key], replay(`partial.${key}`));
}

function checkDecision(get: GetSource, p: Witnesses["C6"]) {
  const layout = (path: string) => get("C6.Layout", path);
  includesFacts("required view", p.view, layout("input.view"));
  agree("offer", layout("input.quote"), p.quote);
  agree("withdrawal", layout("expected.travelOnly"), p.travelOnly);
  agree("published default", layout("input.fallback"), p.fallback);
  agree("timeout", layout("expected.expired"), p.expired);
  agree("private request", p.outcomes[0].request, layout("input.custody.request"));
  const settlements = rows(layout("expected.settlements"));
  agree("settlement chain", settlements.length, p.outcomes.length + 1);
  for (const [i, row] of p.outcomes.entries()) {
    includesFacts("settlement", settlements[i], {
      state: row.state,
      request: row.request,
      reserved: row.reserved,
      spent: Math.abs(row.delta),
    });
  }
  const paid = p.outcomes.at(-1);
  requireThat(paid, "manifest", "paid");
  includesFacts("replay", settlements.at(-1), {
    state: "replayed",
    request: paid.request,
    spent: Math.abs(paid.delta),
    reserved: 0,
  });
  const alarm = (field: string) => get("C5.Safety", `input.offer.${field}`);
  agree("warning", p.exit.warningAt, layout("input.alarm.U"), alarm("U"));
  agree("open", p.exit.open, layout("input.alarm.O"), alarm("O"));
  agree("close", p.exit.close, layout("input.alarm.S"), alarm("S"));
  agree("uncertainty", p.exit.uncertainty, alarm("uncertainty"));
}
// Lexicographer's v1 namespace. A new source meaning needs an explicit
// binding here. Neither array order nor a locally reissued packet assigns IDs.
const recipeVocabulary = {
  actions: new Map([["bounce", 1]]),
  layers: new Map([["skin compresses", 1]]),
  sockets: new Map([["top center", 1]]),
  channels: new Map([
    ["support", 0],
    ["sound", 1],
  ]),
};
function capability(space: keyof typeof recipeVocabulary, name: unknown) {
  const value = recipeVocabulary[space].get(label(name, space));
  requireThat(value !== undefined, "manifest", space);
  return value;
}
function checkBase(recipe: Witnesses["C2"], get: GetSource) {
  const base = (key: string) => get("C2.Lexicographer", `input.base.${key}`);
  for (const key of ["version", "sense", "form", "massG", "material", "stamps"] as const)
    agree(key, recipe[key], base(key));
  for (const key of ["noun", "alias", "sound", "visible"] as const)
    agree(key, recipe.identity[key], base(key));
  agree("base part", recipe.basePart, base("part"));
  agree("base cue", recipe.baseCue, base("cue"));
  agree("needs", recipe.needs, [base("need")]);
  agree("exclusions", recipe.exclusions, [base("exclusion")]);
  agree("actuators", recipe.actuators, [base("actuator")]);
  agree("actions", recipe.actions, [capability("actions", base("action"))]);
  agree("rig layers", recipe.rig, [capability("layers", base("rig"))]);
  const channels = list(label, 1, 32)(base("channels"), "channels");
  requireThat(unique(channels), "manifest", "repeated source channel");
  const mask = channels.reduce((bits, name) => bits + 2 ** capability("channels", name), 0);
  agree("channels", recipe.channelMask, mask);

  // The source supplies the unmodified dimensions. Width is resolved by
  // the operation stack, and the box must occupy that declared envelope.
  const [width, height] = recipe.dimensionsMm;
  agree("base dimensions", [recipe.profile.base[0], height], base("dimensionsMm"));
  agree("resolved hull", recipe.hulls, [
    { shape: base("hull"), boundsMm: [-width / 2, -height / 2, width / 2, height / 2] },
  ]);
  const role = capability("sockets", base("socket"));
  const socket = recipe.sockets.find((s) => s.role === role);
  requireThat(socket, "manifest", "missing socket");
  agree("top center", socket.pointMm, [0, height / 2]);
}

async function checkJoins(m: Inventory, get: GetSource, v: Witnesses) {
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
  // Match release fields and pages, while the comparison itself is the
  // separately reviewed PressEditor replacement.
  includesFacts("release", v.C1.release, get("C1.Integrator", "input.release"));
  agree("references", v.C1.refs, get("C1.Integrator", "input.refs"));
  agree(
    "pages",
    Object.fromEntries(v.C1.pages.map((page) => [page.name, page.text])),
    get("C1.Integrator", "input.pages"),
  );
  for (const sense of rows(get("C1.Integrator", "input.senses"))) {
    const entry = v.C1.registry.entries.find(
      (e) => e.space === "sense" && e.id === project(sense, "0"),
    );
    requireThat(
      entry && !entry.retired && entry.key === project(sense, "1"),
      "manifest",
      "registered sense",
    );
  }
  const editor = (path: string) => get("C1.PressEditor", path);
  const sample = v.C1.sample;
  agree("reserved slug", sample.slug, editor("input.slug"));
  agree("story kind", sample.kind, editor("input.kind"));
  agree("replacement", sample.comparison, editor("input.replacement"));
  agree(
    "rechecked comparison",
    { eligible: sample.eligible, evidence: sample.proof },
    editor("expected.rechecked"),
  );
  // Reconstruct full and omit-one readings from the independent keys.
  const recipe = v.C2;
  const lex = (path: string) => get("C2.Lexicographer", path);
  checkBase(recipe, get);
  agree("sound", recipe.attacks, lex("expected.sound"));
  agree("marks", recipe.marks, lex("expected.marks"));
  agree("muted", recipe.mutedMarks, lex("expected.muted.marks"));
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
  const projections = keys.map((key) => {
    const included = new Set(key.map(([operation]) => operation));
    const effects = recipe.effects.filter((e) => included.has(e.operation));
    return [
      ...resolvedTraits(recipe, key),
      [recipe.basePart, ...effects.map((e) => e.part)],
      [recipe.baseCue, ...effects.map((e) => e.cue)],
    ];
  });
  for (const view of Object.keys(recipe.readings))
    agree(view, projections, get("C2.Lexicographer", `expected.projections.${view}`));
  agree("audible", get("C2.Director", "expected.audible"), get("C2.Spark", "expected.attacks"));
  checkTravel(get, v.C3);
  checkSimulation(get, v);
  await checkAuthority(get, v);
  checkDecision(get, v.C6);
  for (const role of ["C5.Rooms", "C5.Wire"]) {
    const trace = [get(role, "input.aligned"), get(role, "expected.aligned")];
    requireThat((await sha256(JSON.stringify(trace))) === m.timing, "manifest", "timing");
    agree("old schedule", trace[0], project(v.C5, "aligned"));
    agree("displaced schedule", trace[1], project(v.C5, "timing"));
  }
}

type Validate = (value: unknown) => Promise<Packet>;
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
    const checked = new Map<string, Packet>();
    for (const p of m.packets)
      for (const f of p.fixtures) {
        const value = await validate(vectors[f.name]);
        checked.set(f.name, value);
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
    await checkJoins(m, get, witnesses(checked));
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
