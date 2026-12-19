import { canonical, snapshot as detached } from "./bytes.ts";
import {
  choice,
  evidence,
  flag,
  hash,
  id,
  integer,
  label,
  list,
  mask,
  nullable,
  type Parsed,
  point,
  requireThat,
  same,
  seat,
  shape,
  shortId,
  signed,
  tagged,
  tuple,
  u32,
  unique,
} from "./validation.ts";

const packet = choice("C4.v1");
const entity = shape({ contest: id, slot: id, generation: id });
const emitter = shape({ entity, socket: id });
const current = shape({ ref: entity, revision: id });
function matches(a: Parsed<typeof entity>, b: Parsed<typeof entity>) {
  return a.contest === b.contest && a.slot === b.slot && a.generation === b.generation;
}
const axis = integer(-127, 127);
const motion = shape({
  kind: choice("motion"),
  x: axis,
  y: axis,
  held: u32,
  edges: list(
    shape({ id, action: choice("Jump", "Handle", "Return", "Release", "Stamp"), pressed: flag }),
  ),
});
const stamp = { kind: choice("stamp"), request: id };
const pose = shape({ x: signed, y: signed, turn: integer(0, 65535) });
const intent = tagged("kind", {
  motion,
  handle: shape({
    kind: choice("handle"),
    target: entity,
    socket: id,
    verb: choice("pull", "push", "lift", "grab", "release", "use", "throw", "turn", "wake"),
  }),
  stamp: tagged("action", {
    amend: shape({
      ...stamp,
      action: choice("amend"),
      target: entity,
      socket: id,
      expectedRevision: id,
      operation: shortId,
      value: signed,
    }),
    print: shape({
      ...stamp,
      action: choice("print"),
      sense: shortId,
      operations: list(tuple(shortId, signed), 0, 4),
      pose,
    }),
    lift: shape({ ...stamp, action: choice("lift"), target: entity, expectedRevision: id }),
    join: shape({
      ...stamp,
      action: choice("join"),
      from: entity,
      to: entity,
      fromSocket: id,
      toSocket: id,
      fromRevision: id,
      toRevision: id,
    }),
  }),
  settings: shape({ kind: choice("settings"), rounds: integer(2, 4), board: id }),
  lock: shape({ kind: choice("lock"), request: id, revision: id, quoteDigest: hash }),
  proof: shape({ kind: choice("proof") }),
  back: shape({ kind: choice("back") }),
  undo: shape({ kind: choice("undo") }),
  go: shape({ kind: choice("go") }),
  return: shape({ kind: choice("return") }),
  release: shape({ kind: choice("release") }),
  resume: shape({ kind: choice("resume") }),
  rematch: shape({ kind: choice("rematch") }),
});
const ends = { Lobby: 0x100000000, Orders: 900, Make: 2160, Run: 2400 };
const command = shape({
  match: id,
  epoch: id,
  contest: id,
  phase: choice("Lobby", "Orders", "Make", "Run"),
  phaseRevision: id,
  intendedTick: u32,
  bindingGeneration: id,
  timingEpoch: id,
  inputRevision: id,
  sequence: id,
  intent,
});
export type SeatCommand = Parsed<typeof command>;
function checkCommand(c: SeatCommand) {
  const i = c.intent;
  requireThat(c.intendedTick < ends[c.phase], "range", "command.intendedTick");
  const phase =
    i.kind === "settings"
      ? "Lobby"
      : i.kind === "lock"
        ? "Orders"
        : ["proof", "back", "undo", "go"].includes(i.kind)
          ? "Make"
          : undefined;
  requireThat(!phase || phase === c.phase, "command", "command.phase");
  if (i.kind === "stamp" || i.kind === "handle" || i.kind === "motion")
    requireThat(c.phase === "Run" || c.phase === "Make", "command", "field input");
  if (i.kind === "motion") {
    requireThat(
      i.edges.every((e, n) => n === 0 || e.id > i.edges[n - 1].id),
      "command",
      "motion.edges",
    );
  } else if ("target" in i) {
    requireThat(c.contest === i.target.contest, "command", "intent.target");
  } else if (i.kind === "stamp") {
    if (i.action === "print")
      requireThat(unique(i.operations.map(([op]) => op)), "command", "print.operations");
    else
      requireThat(
        i.from.contest === c.contest && i.to.contest === c.contest && i.from.slot !== i.to.slot,
        "command",
        "join",
      );
  }
}
const receipt = shape({
  request: id,
  tick: u32,
  state: choice("applied", "refused", "reserved"),
  reason: choice(
    "accepted",
    "target changed",
    "blocked gate",
    "unfree socket",
    "no clearance",
    "too far",
    "occupied support",
    "conflict",
    "exhausted",
    "expired",
  ),
  reservation: u32,
  delta: signed,
  affected: list(current),
});
const role = choice("rider", "held tool", "grip", "load");
const deck = shape({
  predictedAt: u32,
  acquiredAt: u32,
  sampleTick: u32,
  releaseTick: u32,
  missedFrame: u32,
  recoveredAt: u32,
  stillAttached: flag,
  presentationRevision: id,
  staleOffsetMs: u32,
  ref: entity,
  transformMm: point,
  attached: list(role, 1),
  attachments: list(shape({ role, tick: u32, generation: id, offsetMm: point, worldMm: point })),
});
function checkSupport(d: Parsed<typeof deck>) {
  requireThat(
    d.predictedAt <= d.acquiredAt &&
      d.acquiredAt <= d.sampleTick &&
      d.sampleTick < d.missedFrame &&
      d.releaseTick === d.missedFrame &&
      d.recoveredAt > d.missedFrame &&
      !d.stillAttached,
    "support",
    "deck.release",
  );
  requireThat(
    same(
      d.attached,
      d.attachments.map((a) => a.role),
    ) &&
      d.attachments.every(
        (a) =>
          a.generation === d.ref.generation &&
          a.tick === d.sampleTick &&
          a.worldMm.every((v, i) => v === d.transformMm[i] + a.offsetMm[i]),
      ),
    "support",
    "deck.sample",
  );
}
const eventId = shape({
  match: id,
  epoch: id,
  contest: id,
  phaseRevision: id,
  compositionRevision: id,
  tick: u32,
  ordinal: id,
});
const event = shape({
  id: eventId,
  kind: choice("strike"),
  subject: entity,
  emitter,
  receiver: entity,
  owner: nullable(seat),
  actor: nullable(seat),
  operatorAction: nullable(id),
  parents: list(
    shape({
      kind: choice("amend", "wake", "print", "link", "support", "strike"),
      actor: seat,
      transfer: id,
    }),
  ),
  reason: label,
  before: signed,
  after: signed,
  contact: shape({ impulse: u32, normal: point, pointMm: point }),
});
const signal = shape({
  id,
  incident: id,
  signal: choice("score"),
  channel: choice("bell"),
  pitch: choice("low", "middle", "high"),
  onset: u32,
  end: u32,
  emitter,
  receiver: entity,
  contributors: list(id),
});
const transfer = shape({
  packet,
  evidence,
  kind: choice("transfer"),
  bindingSeat: seat,
  command,
  current,
  receipt,
  retry: receipt,
  event,
  requiredParents: list(id),
  signals: list(signal, 1),
  marks: list(id),
  attacks: list(id),
  deck,
});

type Sample = { tick: number; ref: Parsed<typeof entity> };

/** Only actual observations extend a slot's timeline. Prediction, release
 * and playback tails do not establish occupancy. Grouping by contest and
 * slot also keeps generation comparisons independent of packet order. */
function checkSamples(samples: Sample[]) {
  samples.sort(
    (a, b) => a.ref.contest - b.ref.contest || a.ref.slot - b.ref.slot || a.tick - b.tick,
  );
  for (const [index, { tick, ref }] of samples.entries()) {
    requireThat(tick < ends.Run, "cause", "observation outside Run");
    const previous = samples[index - 1];
    if (!previous || previous.ref.contest !== ref.contest || previous.ref.slot !== ref.slot)
      continue;
    requireThat(
      previous.tick === tick
        ? previous.ref.generation === ref.generation
        : previous.ref.generation <= ref.generation,
      "cause",
      "slot history",
    );
  }
}

function checkHistory(t: Parsed<typeof transfer>) {
  const { deck: d, receipt: r, event: e } = t;
  // checkSupport already binds each attachment to this exact sample
  // tick, generation and transform.
  const live: Sample[] = [
    { tick: d.acquiredAt, ref: d.ref },
    { tick: d.sampleTick, ref: d.ref },
    { tick: r.tick, ref: t.current.ref },
  ];
  for (const change of r.affected) live.push({ tick: r.tick, ref: change.ref });
  // The changed-target receipt names the current occupant. Its retained
  // attribution belongs to the earlier composition and cannot act on it.
  const contacts: Sample[] = r.reason === "target changed" ? [] : live;
  for (const ref of [e.subject, e.emitter.entity, e.receiver])
    contacts.push({ tick: e.id.tick, ref });
  for (const s of t.signals) {
    contacts.push({ tick: s.onset, ref: s.emitter.entity }, { tick: s.onset, ref: s.receiver });
  }
  checkSamples(live);
  if (contacts !== live) checkSamples(contacts);
}

function checkTransfer(t: Parsed<typeof transfer>) {
  const { command: c, receipt: r, current: now, event: e } = t;
  const i = c.intent;
  requireThat(
    c.phase === "Run" && i.kind === "stamp" && i.action === "amend",
    "command",
    "transfer.amend",
  );
  requireThat(
    r.request === i.request && r.tick === c.intendedTick && canonical(r) === canonical(t.retry),
    "receipt",
    "request",
  );
  // The event is historical evidence for the aimed generation. Never
  // rewrite its owner or operator to describe a recycled target.
  requireThat(
    i.target.contest === now.ref.contest &&
      i.target.slot === now.ref.slot &&
      (now.ref.generation > i.target.generation ||
        (now.ref.generation === i.target.generation && now.revision >= i.expectedRevision)),
    "receipt",
    "target history",
  );
  const changed = !matches(i.target, now.ref) || i.expectedRevision !== now.revision;
  if (r.state === "refused") {
    requireThat(
      !r.reservation &&
        !r.delta &&
        !r.affected.length &&
        r.reason !== "accepted" &&
        (r.reason === "target changed") === changed,
      "receipt",
      "refusal",
    );
  } else {
    requireThat(!changed && r.reason === "accepted", "receipt", "revision");
    if (r.state === "reserved") {
      requireThat(r.reservation === 1 && !r.delta && !r.affected.length, "receipt", "reservation");
    } else {
      const [a] = r.affected;
      requireThat(
        !r.reservation &&
          r.delta === -1 &&
          r.affected.length === 1 &&
          matches(a.ref, i.target) &&
          a.revision === now.revision + 1,
        "receipt",
        "amend",
      );
    }
  }
  checkSupport(t.deck);
  const key = e.id;
  requireThat(
    key.match === c.match &&
      key.epoch === c.epoch &&
      key.contest === c.contest &&
      key.phaseRevision === c.phaseRevision &&
      key.tick >= r.tick &&
      key.tick < ends[c.phase] &&
      e.receiver.contest === c.contest &&
      t.deck.ref.contest === c.contest &&
      matches(e.subject, i.target) &&
      matches(e.emitter.entity, e.subject) &&
      e.emitter.socket === i.socket,
    "cause",
    "event",
  );
  const parents = e.parents;
  const amendment = parents.findLastIndex((p) => p.kind === "amend");
  const wake = parents.findLastIndex((p) => p.kind === "wake");
  requireThat(
    unique(t.requiredParents) &&
      same(
        t.requiredParents,
        parents.map((p) => p.transfer),
      ) &&
      amendment >= 0 &&
      wake > amendment &&
      parents[amendment].actor === t.bindingSeat &&
      parents[wake].actor === e.actor &&
      e.operatorAction !== null,
    "cause",
    "parents",
  );
  const ids = t.signals.map((s) => s.id);
  requireThat(unique(ids) && same(ids, t.marks) && same(ids, t.attacks), "signal", "score");
  for (const [n, s] of t.signals.entries()) {
    requireThat(
      matches(s.emitter.entity, e.subject) &&
        s.emitter.socket === e.emitter.socket &&
        matches(s.receiver, e.receiver) &&
        same(s.contributors, t.requiredParents),
      "cause",
      "signal",
    );
    requireThat(
      (n === 0 ? s.onset === key.tick : s.onset >= t.signals[n - 1].onset) && s.end > s.onset,
      "signal",
      "onset",
    );
  }
  checkHistory(t);
}

const support = tuple(id, id, id);
const frame = shape({
  tick: u32,
  phase: choice("Run"),
  deadline: id,
  ack: u32,
  bindings: list(tuple(seat, id)),
  presentationRevision: id,
  poses: list(tuple(id, id, signed, signed)),
  supports: list(support),
  windows: list(tuple(u32, u32)),
  conditions: list(label),
  // Remaining stamps in Run, one entry per seat.
  budgets: list(integer(0, 3)),
  finishMask: mask,
  scores: list(signed),
});
const ledger = shape({
  boardDigest: hash,
  compositionDigest: hash,
  maker: seat,
  travel: list(id),
  opening: id,
  gauge: label,
  outcomes: list(integer(0, 1)),
  delta: signed,
  totals: list(signed),
  observed: list(tuple(id, id, id, id, id, u32, id), 1),
});
const control = choice("jump", "steer", "release", "hold", "dismount", "grip");
const direction = choice("none", "left", "right");
const input = { control: id, inputRevision: id, generation: id };
const closure = shape({
  ...input,
  direction,
  tick: u32,
  edge: control,
  highWater: u32,
  cutoff: u32,
  ingress: u32,
  occupied: flag,
  proved: flag,
});
const warning = shape({
  incident: id,
  seat,
  generation: id,
  revision: id,
  coverage: id,
  control: id,
  inputRevision: id,
  lead: id,
  direction,
  support,
  visible: tuple(u32, u32),
  displayed: flag,
  display: shape({
    ...input,
    seat,
    incident: id,
    support,
    allowance: u32,
    revision: id,
    coverage: id,
    at: u32,
  }),
  unobscured: flag,
  joint: flag,
  lossAt: nullable(u32),
  D: u32,
  F: u32,
  last: u32,
  controls: list(control, 1),
  closure: list(closure),
  pulses: list(tuple(u32, id), 1),
  force: flag,
  revalidatedAt: u32,
  interrupted: flag,
  actor: choice("human", "CPU"),
  synced: flag,
  resumed: flag,
  incidentEnd: u32,
  handbackAt: u32,
});
const snapshot = shape({
  packet,
  evidence,
  kind: choice("snapshot"),
  frame,
  ledger,
  warning,
});

function checkLedger(f: Parsed<typeof frame>, l: Parsed<typeof ledger>) {
  requireThat(
    f.deadline === ends[f.phase] &&
      f.tick < f.deadline &&
      f.bindings.length === 6 &&
      unique(f.bindings.map(([s]) => s)) &&
      f.windows.every(([a, b]) => a <= b && b <= f.deadline),
    "ledger",
    "frame",
  );
  requireThat(
    unique(f.poses.map(([slot]) => slot)) &&
      unique(f.supports.map(([, slot]) => slot)) &&
      f.supports.every(
        ([contest, slot, g]) =>
          contest === l.observed[0][2] && f.poses.some((p) => p[0] === slot && p[1] === g),
      ),
    "ledger",
    "pose",
  );
  requireThat(
    [f.scores, f.budgets, l.travel, l.totals, l.outcomes].every((xs) => xs.length === 6) &&
      l.delta === 6 * l.outcomes[l.maker - 1] - l.outcomes.reduce((a, b) => a + b, 0) &&
      l.totals.every((v, n) => v === f.scores[n] + (n === l.maker - 1 ? l.delta : 0)),
    "ledger",
    "settlement",
  );
  const prefix = l.observed[0].slice(0, 5);
  requireThat(
    l.observed.every((e, n) => {
      const last = l.observed[n - 1];
      return (
        same(prefix, e.slice(0, 5)) &&
        e[5] < f.deadline &&
        (!last || e[5] > last[5] || (e[5] === last[5] && e[6] > last[6]))
      );
    }),
    "ledger",
    "observed",
  );
}
function checkWarning(w: Parsed<typeof warning>, f: Parsed<typeof frame>) {
  const d = w.display;
  const [start, end] = w.visible;
  requireThat(
    w.F === w.D + w.lead &&
      w.last === w.D + w.controls.length - 1 &&
      w.last <= w.F &&
      w.F < f.deadline &&
      w.incidentEnd >= w.F &&
      w.handbackAt > w.incidentEnd &&
      w.synced &&
      w.resumed,
    "safety",
    "handback",
  );
  requireThat(
    w.pulses.every(
      ([t, o], n) =>
        !n || t > w.pulses[n - 1][0] || (t === w.pulses[n - 1][0] && o > w.pulses[n - 1][1]),
    ),
    "safety",
    "pulse",
  );
  // The last participating pulse sets the full warning lead. The visible
  // display has a separate usable interval after accounting for uncertainty.
  const latest = w.pulses[w.pulses.length - 1][0];
  const bound = (e: Parsed<typeof closure> | Parsed<typeof warning>["display"]) =>
    e.control === w.control && e.generation === w.generation && e.inputRevision === w.inputRevision;
  const confirmed =
    w.displayed &&
    w.unobscured &&
    w.joint &&
    bound(d) &&
    d.incident === w.incident &&
    same(d.support, w.support) &&
    d.seat === w.seat &&
    d.revision === w.revision &&
    d.coverage === w.coverage &&
    d.at >= start &&
    latest <= d.at &&
    latest + 60 <= w.D &&
    d.at + 30 + d.allowance <= w.D &&
    (w.direction !== "none") === w.controls.includes("steer") &&
    end >= w.last &&
    (w.lossAt === null || w.lossAt > w.last) &&
    w.revalidatedAt === w.F &&
    f.bindings.some(([s, g]) => s === w.seat && g === w.generation) &&
    f.supports.some((s) => same(s, w.support));
  const prefix =
    w.closure.length === w.controls.length &&
    w.closure.every(
      (c, n) =>
        c.proved &&
        bound(c) &&
        // A wrong held direction remains occupied. Only evidence of vacancy
        // can ever make this sample eligible for a substitute.
        (c.edge === "steer" || c.direction === "none") &&
        c.tick === w.D + n &&
        c.edge === w.controls[n] &&
        c.cutoff === c.tick + 13 &&
        c.ingress >= c.tick &&
        c.ingress < c.cutoff &&
        (!n || c.highWater >= w.closure[n - 1].highWater),
    );
  // A proved vacancy can admit a CPU. An unresolved slot can only interrupt.
  const vacant = w.closure.some((c) => !c.occupied);
  if (w.actor === "CPU") requireThat(w.interrupted && prefix && vacant, "safety", "actor");
  if (!confirmed || !prefix || vacant) requireThat(w.interrupted, "safety", "interruption");
  if (w.force)
    requireThat(confirmed && prefix && (!vacant || w.actor === "CPU"), "safety", "force");
}
const source = shape({
  id,
  tick: u32,
  ordinal: id,
  owner: nullable(seat),
  operator: seat,
  channel: choice("sound"),
  struckPart: id,
  energy: u32,
  loss: u32,
  damping: u32,
  received: u32,
  threshold: id,
  emitter: id,
  striker: id,
  receiver: id,
  incident: id,
  pitch: choice("L", "M", "H", "X"),
  signal: id,
  onset: u32,
  end: u32,
  contributors: list(id, 1),
  response: choice("goal", "damped", "other"),
});
const take = shape({
  name: label,
  score: list(tuple(u32, choice("L", "M", "H", "D", "X")), 1),
  wake: nullable(u32),
  sources: list(source, 1),
  delivery: list(id),
});
const result = shape({
  name: label,
  progress: list(integer(0, 3)),
  brackets: list(u32),
  result: choice("wake", "mastery", "retry", "page"),
  sleeper: choice("asleep", "awake"),
  page: flag,
  mastery: flag,
  captions: list(id),
  gaps: list(u32),
  difference: nullable(u32),
  next: choice("L", "M", "H", "done"),
  attacks: list(id),
  marks: list(id),
});
const bell = shape({ packet, evidence, kind: choice("bell"), take, result });
function checkBell(t: Parsed<typeof take>, r: Parsed<typeof result>) {
  const sources = new Set(t.sources.map((s) => s.id));
  // The tick and authority ordinal identify a physical contact within this
  // take. Reissuing its signal or contact ID cannot mint another impact.
  requireThat(unique(t.sources.map((s) => `${s.tick}/${s.ordinal}`)), "bell", "physical identity");
  const signals = t.sources.map((s) => s.signal);
  requireThat(
    t.name === r.name &&
      sources.size === t.sources.length &&
      sources.size === t.score.length &&
      unique(signals) &&
      new Set(t.delivery).size === sources.size &&
      t.delivery.every((i) => sources.has(i)),
    "bell",
    "delivery",
  );
  requireThat(
    [r.captions, r.marks, r.attacks].every((ids) => same(ids, signals)),
    "bell",
    "channels",
  );
  // Delivery can repeat or reverse. Compute the rhythm from the set of
  // undamped target pitches at each tick, retaining every physical attack.
  const moments = new Map<number, Set<string>>();
  for (const [n, s] of t.sources.entries()) {
    const [tick, note] = t.score[n];
    const response = s.received < s.threshold ? "damped" : s.pitch === "X" ? "other" : "goal";
    requireThat(
      unique(s.contributors) &&
        s.received === Math.max(0, s.energy - s.loss - s.damping) &&
        s.response === response &&
        tick === s.tick &&
        tick === s.onset &&
        s.end > tick &&
        note === (response === "damped" ? "D" : s.pitch),
      "bell",
      "impact",
    );
    const pitches = moments.get(tick) ?? new Set<string>();
    if (response === "goal") pitches.add(s.pitch);
    moments.set(tick, pitches);
  }
  const progress: number[] = [];
  const brackets: number[] = [];
  let steps: number[] = [];
  const ticks = Array.from(moments.keys()).sort((a, b) => a - b);
  for (const tick of ticks) {
    const notes = moments.get(tick);
    if (notes && notes.size > 1) {
      brackets.push(tick);
      steps = [];
    } else if (notes?.has("L")) steps = [tick];
    else if (notes?.size) {
      if (notes.has(["L", "M", "H"][steps.length])) steps.push(tick);
      else steps = [];
    }
    progress.push(steps.length);
  }
  const [a, b, c] = steps;
  const complete = steps.length === 3;
  const awake = t.wake !== null && t.wake <= (c ?? ticks[ticks.length - 1]);
  const gaps = complete ? [b - a, c - b] : [];
  const difference = complete ? Math.abs(gaps[1] - gaps[0]) : null;
  const page = complete && !awake;
  const mastery = page && difference !== null && difference <= 15;
  requireThat(
    same(r.progress, progress) &&
      same(r.brackets, brackets) &&
      same(r.gaps, gaps) &&
      r.difference === difference &&
      r.next === ["L", "M", "H", "done"][steps.length],
    "bell",
    "rhythm",
  );
  requireThat(
    r.page === page &&
      r.mastery === mastery &&
      r.sleeper === (awake ? "awake" : "asleep") &&
      r.result === (awake ? "wake" : mastery ? "mastery" : page ? "page" : "retry"),
    "bell",
    "result",
  );
}
const simulation = tagged("kind", {
  command: shape({ packet, evidence, kind: choice("command"), command }),
  transfer,
  snapshot,
  bell,
});
export type SimulationPacket = Parsed<typeof simulation>;
const liveEndpoint = shape({ ref: entity, revision: id, socket: id });
const joinTargets = shape({ from: liveEndpoint, to: liveEndpoint });
export type JoinTargets = Parsed<typeof joinTargets>;

/** Admission checks both live endpoints atomically. The two expected
 * revisions refer to independently editable placements. */
export async function verifyJoin(value: unknown, targets: JoinTargets) {
  const packet = readSimulation(detached(value));
  requireThat(packet.kind === "command", "command", "Join envelope");
  const intent = packet.command.intent;
  requireThat(intent.kind === "stamp" && intent.action === "join", "command", "Join intent");
  const { from, to } = joinTargets(detached(targets), "targets");
  requireThat(
    matches(intent.from, from.ref) &&
      intent.fromSocket === from.socket &&
      intent.fromRevision === from.revision &&
      matches(intent.to, to.ref) &&
      intent.toSocket === to.socket &&
      intent.toRevision === to.revision,
    "receipt",
    "Join targets",
  );
  return packet;
}
export function readSimulation(value: unknown): SimulationPacket {
  const p = simulation(value, "C4");
  switch (p.kind) {
    case "command":
      checkCommand(p.command);
      break;
    case "transfer":
      checkCommand(p.command);
      checkTransfer(p);
      break;
    case "snapshot":
      checkLedger(p.frame, p.ledger);
      checkWarning(p.warning, p.frame);
      break;
    case "bell":
      checkBell(p.take, p.result);
      break;
  }
  return p;
}
