import { fingerprint, sha256 } from "./bytes.ts";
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
  seat,
  shape,
  signed,
  tagged,
  u32,
  unique,
} from "./validation.ts";

const packet = choice("C5.v1");
const aligned = shape({
  unit: choice("1/3 ms"),
  tick: choice(50),
  phase: choice("Run"),
  epoch: id,
  last: integer(1, 2400),
  D: id,
  H: u32,
  up: u32,
  down: u32,
  sample: u32,
  intended: id,
  host: seat,
  guest: seat,
});
const timing = shape({
  K: id,
  KClose: u32,
  R: u32,
  ackBefore: u32,
  guestIngress: u32,
  hostIngress: u32,
  nextEpoch: id,
  openNext: nullable(u32),
  resolveK: u32,
  resolveStamp: u32,
  resumeD: u32,
  stampClose: u32,
});
const seal = shape({
  seat,
  generation: id,
  highWater: u32,
  digest: hash,
  verified: flag,
  gaps: list(id),
  ack: u32,
});
const occupant = shape({
  seat,
  D: choice("Jump", "steer", "release", "neutral"),
  laterGap: nullable(id),
  carry: flag,
  emergency: flag,
  actor: choice("human", "CPU"),
});
const custody = shape({
  id,
  deadline: u32,
  payloadDigest: hash,
  ingress: u32,
  reservation: u32,
  delta: signed,
});
const request = shape({
  seat,
  id,
  payload: label,
  price: id,
  tick: id,
  sample: u32,
  ingress: u32,
  deadline: u32,
  custody,
  watchdog: u32,
  final: choice("applied", "refused", "interrupted"),
  delta: signed,
  retryDelta: signed,
  at: u32,
});
const stop = shape({
  packet,
  evidence,
  kind: choice("stop"),
  aligned,
  timing,
  origin: signed,
  cursor: u32,
  previousSend: u32,
  lastGrant: id,
  incident: id,
  warning: id,
  mask,
  notice: u32,
  closes: list(u32),
  sealAt: u32,
  seats: list(seal),
  roster: hash,
  occupant,
  requests: list(request),
  displacement: u32,
});
export type StopRecord = Parsed<typeof stop>;

// Local ticks start at 1. Old offers close 12 ticks after their end.
// Displacement affects rulings and the next schedule, never prior admission.
function checkSchedule(s: StopRecord) {
  const { aligned: a, timing: t, displacement: shift } = s;
  const { D, H, tick, last, sample, intended } = a;
  const close = (i: number) => (i + 12) * tick;
  const grant = Math.min(last, Math.floor((s.previousSend + 750) / tick));
  const K = Math.min(last, Math.ceil((H + 750) / tick));
  requireThat(
    s.origin + last === 2399 &&
      D <= last &&
      s.cursor === D - 1 &&
      H === close(D) &&
      a.host !== a.guest,
    "stop",
    "origin",
  );
  requireThat(
    s.previousSend < H &&
      s.lastGrant === grant &&
      grant <= K &&
      s.notice === H + a.down &&
      t.K === K &&
      (grant === last || s.notice < Math.min(grant, K - 1) * tick),
    "stop",
    "notice",
  );
  requireThat(
    t.KClose === close(K) &&
      s.closes.length === K - D + 1 &&
      s.closes.every((at, n) => at === close(D + n)),
    "stop",
    "closes",
  );
  requireThat(
    intended >= D &&
      intended <= K &&
      Math.floor(sample / tick) + 1 === intended &&
      t.hostIngress === sample &&
      t.guestIngress === sample + a.up &&
      t.stampClose === close(intended),
    "stop",
    "sample",
  );
  requireThat(
    t.ackBefore === H + 5250 &&
      t.R === H + 6000 &&
      shift === t.R - H &&
      t.resumeD === t.R &&
      t.resolveStamp === t.stampClose + shift &&
      t.resolveK === t.KClose + shift &&
      t.openNext === (K === last ? null : K * tick + shift) &&
      t.nextEpoch === a.epoch + 1,
    "stop",
    "release",
  );
}
async function checkSeals(s: StopRecord) {
  const { occupant: o, seats, aligned: a, timing: t } = s;
  const live = (n: number) => Boolean(s.mask & (1 << (n - 1)));
  requireThat(
    seats.length === 6 &&
      s.sealAt === t.KClose &&
      live(a.host) &&
      live(a.guest) &&
      seats.every(
        (v, n) =>
          v.seat === n + 1 &&
          v.verified &&
          !v.gaps.length &&
          v.ack >= s.sealAt &&
          v.ack < t.ackBefore,
      ),
    "seal",
    "prefix",
  );
  requireThat(
    (await fingerprint(seats.map((v) => [v.seat, v.generation, v.highWater, v.digest]))) ===
      s.roster,
    "seal",
    "roster",
  );
  // The recorded input at D always occupies D. A later missing packet
  // supplies no proof of vacancy and grants no emergency substitution.
  requireThat(
    !o.emergency &&
      o.actor === (live(o.seat) ? "human" : "CPU") &&
      (o.laterGap === null || (o.laterGap > a.D && o.laterGap <= t.K)),
    "seal",
    "occupant",
  );
}
async function checkRequests(s: StopRecord) {
  const { aligned: a, timing: t, requests } = s;
  requireThat(
    unique(requests.map((r) => r.id)) &&
      [a.host, a.guest].every((n) => requests.some((r) => r.seat === n && r.tick === a.intended)),
    "custody",
    "requests",
  );
  // Arrival order is not purchase order. A custody receipt cannot open a
  // second slot. An applied Run stamp also starts the 45-tick cooldown.
  const lastBySeat = new Map<number, Parsed<typeof request>>();
  for (const r of requests.toSorted((a, b) => a.sample - b.sample)) {
    const prior = lastBySeat.get(r.seat);
    requireThat(
      r.price === 1 &&
        (!prior ||
          (prior.final !== "interrupted" &&
            prior.at <= r.sample &&
            (prior.final !== "applied" || r.tick >= prior.tick + 45))),
      "custody",
      "outstanding stamp",
    );
    lastBySeat.set(r.seat, r);
    const c = r.custody;
    requireThat(
      r.tick >= a.D &&
        r.tick <= t.K &&
        r.deadline === s.closes[r.tick - a.D] &&
        r.tick === Math.floor(r.sample / a.tick) + 1 &&
        r.ingress >= r.sample &&
        r.ingress < r.deadline,
      "custody",
      "ingress",
    );
    if (r.tick === a.intended && (r.seat === a.host || r.seat === a.guest))
      requireThat(
        r.sample === a.sample && r.ingress === (r.seat === a.host ? t.hostIngress : t.guestIngress),
        "custody",
        "aligned",
      );
    requireThat(
      c.id === r.id &&
        c.deadline === r.deadline &&
        c.ingress === r.ingress &&
        !c.reservation &&
        !c.delta &&
        (await sha256(r.payload)) === c.payloadDigest,
      "custody",
      "private",
    );
    requireThat(
      r.watchdog === r.sample + 39000 &&
        r.at <= r.watchdog &&
        r.at === (r.final === "interrupted" ? r.watchdog : r.deadline + s.displacement) &&
        !r.retryDelta &&
        r.delta === (r.final === "applied" ? -r.price : 0),
      "custody",
      "disposition",
    );
  }
}

// Orders has zero-based phase ticks, unlike the local stop schedule above.
const lock = shape({
  packet,
  evidence,
  kind: choice("lock"),
  match: id,
  epoch: id,
  seat,
  generation: id,
  request: id,
  quote: id,
  tick: integer(0, 899),
  originalDeadline: u32,
  ingress: u32,
  balance: fare,
  proposed: list(label, 1, 5),
  fare,
  offer: nullable(label),
  intact: flag,
  editable: flag,
  receipt: choice("locked", "refused", "preview"),
  reserved: fare,
  debit: fare,
  retryDebit: fare,
  remaining: fare,
  claim: nullable(choice("won", "lost")),
  mark: nullable(choice("Gear", "Leaf", "Sail")),
});
function checkLock(l: Parsed<typeof lock>) {
  requireThat(
    l.originalDeadline === (l.tick + 13) * 50 &&
      l.ingress >= l.tick * 50 &&
      l.ingress < l.originalDeadline &&
      !l.retryDebit,
    "lock",
    "admission",
  );
  if (l.receipt !== "refused")
    requireThat(
      unique(l.proposed) &&
        (l.proposed.length > 1 || (!l.fare && l.offer === null && l.claim === null)),
      "lock",
      "route",
    );
  if (l.receipt === "locked") {
    requireThat(
      l.intact &&
        !l.editable &&
        l.reserved === l.fare &&
        l.debit === l.fare &&
        l.balance - l.debit === l.remaining &&
        l.mark !== null &&
        (l.offer === null) === (l.claim === null),
      "lock",
      "settlement",
    );
  } else {
    requireThat(
      l.editable &&
        !l.reserved &&
        !l.debit &&
        l.remaining === l.balance &&
        l.claim === null &&
        l.mark === null &&
        (l.receipt !== "preview" || l.offer === null),
      "lock",
      "uncommitted",
    );
  }
}
const page = shape({ page: id, text: label, sha256: hash });
const save = shape({
  packet,
  evidence,
  kind: choice("save"),
  save: label,
  epoch: id,
  content: hash,
  root: hash,
  pages: list(page, 1),
  branch: id,
  parent: id,
  bindings: list(id),
  accepted: list(seat),
  humans: list(seat),
  host: seat,
  cpu: list(seat),
  oldCues: u32,
  mode: choice("replay", "rejoin"),
  common: choice("Orders", "reveal", "settled"),
  tick: integer(0, 899),
  remaining: integer(0, 900),
  fares: fare,
  reserved: fare,
  debits: fare,
  partialLock: nullable(id),
  locks: list(id, 0, 6),
});
export type SaveRecord = Parsed<typeof save>;
async function checkSave(s: SaveRecord) {
  requireThat(s.save === "gtfm-edition-save-v1", "version", "save");
  const pages = s.pages.map((p) => p.sha256);
  requireThat((await fingerprint(pages)) === s.root, "integrity", "root");
  for (const [n, p] of s.pages.entries())
    requireThat(p.page === n + 1 && (await sha256(p.text)) === p.sha256, "integrity", "page");
  const controllers = [...s.accepted, ...s.cpu];
  requireThat(
    s.branch !== s.parent &&
      !s.oldCues &&
      s.bindings.length === 6 &&
      unique(s.humans) &&
      s.accepted.includes(s.host) &&
      s.accepted.every((n) => s.humans.includes(n)) &&
      controllers.length === 6 &&
      unique(controllers),
    "save",
    "controllers",
  );
  requireThat(unique(s.locks) && s.reserved <= s.fares && s.debits <= s.fares, "save", "balance");
  if (s.common === "Orders") {
    requireThat(!s.debits && s.remaining === 900 - s.tick, "save", "clock");
    if (s.mode === "replay")
      requireThat(!s.tick && !s.locks.length && !s.reserved, "save", "rollback");
    else
      requireThat(
        s.partialLock === null ? !s.reserved : s.locks.includes(s.partialLock),
        "save",
        "rejoin",
      );
  } else {
    requireThat(
      s.locks.length === 6 &&
        !s.tick &&
        !s.remaining &&
        !s.reserved &&
        (s.common === "reveal" || !s.debits),
      "save",
      "Journey",
    );
  }
}
const authority = tagged("kind", { stop, lock, save });
export type AuthorityPacket = Parsed<typeof authority>;
export async function readAuthority(value: unknown): Promise<AuthorityPacket> {
  const p = authority(value, "C5");
  switch (p.kind) {
    case "stop":
      checkSchedule(p);
      await checkSeals(p);
      await checkRequests(p);
      break;
    case "save":
      await checkSave(p);
      break;
    case "lock":
      checkLock(p);
      break;
  }
  return p;
}
