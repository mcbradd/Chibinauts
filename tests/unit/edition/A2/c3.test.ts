import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, control, digest, hostile, sample, source } from "./oracle.ts";

boundary(
  "C3",
  (p) => {
    p.probe.branches[1].pass = [];
  },
  (p) => {
    const [wheel, lever] = p.probe.branches;
    assert.deepEqual([p.probe.endpoint, p.probe.service], ["EMd", "Depot"]);
    assert.deepEqual(wheel.pass, []);
    assert.deepEqual(
      lever.pass,
      ["EMs"],
      "switch passage depends on the interior, not just the landing",
    );
    assert.deepEqual(wheel.views, Array(6).fill("EFc"));
    assert.deepEqual(lever.views, Array(6).fill("ESp"));
    assert.deepEqual(
      p.orders.map((o) => o.debit),
      [0, 0, 0, 1, 0, 0],
    );
    assert.deepEqual(
      p.receipts.filter((r) => r.effect === "lost").map((r) => [r.actor, r.beneficiary]),
      [[6, 5]],
    );
  },
  "travel",
);

hostile("C3", [
  [
    "toll disappears on reveal",
    "travel",
    (p) => {
      p.orders[3].debit = 0;
    },
  ],
  [
    "reverse use of one-way express",
    "travel",
    (p) => {
      p.orders[3].legs[0].direction = 0;
    },
  ],
  [
    "unauthorized fifth Fare",
    "range",
    (p) => {
      p.orders[0].fares = 5;
    },
  ],
  [
    "direction folded into signed ID",
    "range",
    (p) => {
      p.orders[3].legs[1].lane = -1;
    },
  ],
  [
    "disconnected route",
    "travel",
    (p) => {
      p.orders[3].legs[1].lane = 2;
    },
  ],
  [
    "arrival presented as a passage",
    "travel",
    (p) => {
      p.probe.branches[0].pass.push("EMd");
    },
  ],
  [
    "one client overlooks the changed departure",
    "travel",
    (p) => {
      p.probe.branches[1].views[5] = "EFc";
    },
  ],
  [
    "wrong endpoint service",
    "travel",
    (p) => {
      p.probe.service = "Switch";
    },
  ],
  [
    "losing offer replaces the first winner",
    "settlement",
    (p) => {
      p.pending = { seat: 6, family: "B" };
    },
  ],
  [
    "maker awarded the old family twice",
    "settlement",
    (p) => {
      p.receipts.push({ ...p.receipts[2], tick: 3001 });
    },
  ],
  [
    "duplicate receipt",
    "settlement",
    (p) => {
      p.receipts.push(p.receipts[1]);
    },
  ],
  [
    "conflated actor and beneficiary",
    "settlement",
    (p) => {
      p.receipts[5].beneficiary = 6;
    },
  ],
  [
    "effective override skipped",
    "settlement",
    (p) => {
      p.played = "A";
    },
  ],
  [
    "previous cargo counted as one",
    "settlement",
    (p) => {
      p.votes[0] = 3;
    },
  ],
  [
    "wrong winning kit",
    "settlement",
    (p) => {
      p.winner = "L";
    },
  ],
  [
    "only the occupants counted in lift traffic",
    "travel",
    (p) => {
      p.lift.loads = [1, 1];
    },
  ],
  [
    "lost reserve",
    "travel",
    (p) => {
      p.power.enabled = 200;
    },
  ],
  [
    "ninth bit",
    "range",
    (p) => {
      p.power.fresh = 256;
    },
  ],
  [
    "rematch without rotation",
    "travel",
    (p) => {
      p.rematch++;
    },
  ],
  [
    "one-seat shift of the seal",
    "travel",
    (p) => {
      p.seal = [4, 5, 6, 1, 2, 3];
    },
  ],
  [
    "subthreshold transfer accepted",
    "receiver",
    (p) => {
      p.receiver.measured = 99;
    },
  ],
  [
    "hovering load credited",
    "receiver",
    (p) => {
      p.receiver.contact = false;
    },
  ],
  [
    "changed terrain under old digest",
    "integrity",
    (p) => {
      p.opening.terrainMm[0][0]++;
    },
  ],
  [
    "lost gauge threshold",
    "settlement",
    (p) => {
      p.verdict.value = 44;
    },
  ],
  [
    "invented maker score",
    "settlement",
    (p) => {
      p.verdict.delta = 4;
    },
  ],
  [
    "rival receives maker points",
    "settlement",
    (p) => {
      p.verdict.scores[1] = 2;
    },
  ],
  [
    "terminal board promises another trip",
    "settlement",
    (p) => {
      p.length = 12;
      p.contest = 12;
      p.maker = 4;
      p.rematch = 4;
      p.seal = [5, 6, 1, 2, 3, 4];
      p.starts = ["EYw", "EBb", "EMa", "EFb", "ETw", "ESb"];
    },
  ],
]);

test("Atlas, receiver and habitat preserve independent settlement and gate observations", async () => {
  const { validatePacket } = await api();
  const p = sample("C3");
  assert.deepEqual(p.receipts, source("A2.C3.Atlas").expected.ledger.effects);
  assert.deepEqual(p.verdict.fares, source("A2.C3.Habitat").expected.verdict.fares);
  assert.deepEqual(p.verdict.scores, source("A2.C3.Receiver").expected.settlement.scores);
  p.receiver.measured = 100;
  assert.deepEqual(await validatePacket(p), p);
  for (const bit of [1, 2, 4, 8, 16, 32, 64, 128]) {
    p.power.reserve = bit;
    p.power.enabled = 200 | bit;
    assert.deepEqual(await validatePacket(p), p);
  }
  // Rotate the maker back to Quill for the final contest of a later match.
  const last = {
    ...p,
    contest: 12,
    rematch: 4,
    seal: [5, 6, 1, 2, 3, 4],
    starts: ["EYw", "EBb", "EMa", "EFb", "ETw", "ESb"],
    verdict: { ...p.verdict, next: null },
  };
  assert.deepEqual(await validatePacket(last), last);
});

for (const [index, falseCause] of [
  [0, "EMa-EMl"],
  [1, "prior-L"],
  [2, "prior-A"],
  [4, "fan-B"],
  [5, "seal-6"],
  [7, "finish-63"],
] as const) {
  test(`Atlas receipt ${index} rejects a false cause even with the correct actor and beneficiary`, async () => {
    const { validatePacket } = await api();
    const v = sample("C3");
    const actual = source("A2.C3.Atlas").expected.ledger.effects[index];
    assert.deepEqual(v.receipts[index], actual);
    await validatePacket(v);
    v.receipts[index].cause = falseCause;
    await assert.rejects(validatePacket(v), { code: "settlement" });
    v.receipts[index] = actual;
    await validatePacket(v);
  });
}
test("a mirrored lane definition changes storage direction but not the paid journey", async () => {
  const { validatePacket } = await api();
  const v = sample("C3");
  const lane = v.lanes.find((l) => l.id === 1);
  assert(lane);
  [lane.from, lane.to] = [lane.to, lane.from];
  v.orders[3].legs[1].direction = 0;
  v.lift.punches = [2, 4];
  v.lift.loads = [1, 1];
  v.lift.next = v.lift.old;
  assert.deepEqual(await validatePacket(v), v);
});
test("six Make edits fit, a seventh still fails with a fresh opening digest", async () => {
  const { validatePacket } = await api();
  const make = (n: number) => {
    const v = sample("C3");
    const edits = v.opening.bodies
      .slice(0, n)
      .map(([, x, y], i) => ({ placement: i + 1, position: [x, y], revision: i + 2, turn: 0 }));
    const opening = { ...v.opening, edits, revision: n + 1 };
    return { ...v, opening, openingDigest: digest(JSON.stringify(opening)) };
  };
  const legal = make(6);
  assert.deepEqual(await validatePacket(legal), legal);
  await assert.rejects(validatePacket(make(7)), { code: "range" });
});

function splitClaims() {
  const p = sample("C3");
  p.sites.push(
    { id: "ESl", district: "S", mark: "L", service: "flag" },
    { id: "ESw", district: "S", mark: "S", service: "Workshop" },
  );
  p.lanes.push({ id: 39, from: "ESl", to: "ESw", oneWay: false, steps: 1, toll: 0 });
  const second = p.orders[5];
  second.origin = "ESl";
  second.endpoint = "ESw";
  second.legs[0].lane = 39;
  p.workshops.push({ site: "ESw", receiver: 2, winner: { family: "B", seat: 6 } });
  Object.assign(p.receipts[5], { effect: "pending", beneficiary: null, cause: "fan-B" });
  return { ...p, otherReceivers: [{ ...p.receiver, id: 2 }] };
}
control(
  "two independent Workshops",
  splitClaims(),
  (p) => {
    p.workshops.pop();
  },
  (p) => {
    const bids = p.orders.filter((o) => o.claim === "A" || o.claim === "B");
    assert.deepEqual(
      p.workshops.map((w) => [w.site, w.winner.seat, w.winner.family]),
      bids.map((o) => [o.endpoint, o.seat, o.claim]),
    );
  },
);
test("Workshop priority is local to each receiver, only the visited district sets the next encounter", async () => {
  const { validatePacket } = await api();
  const same = sample("C3");
  assert.deepEqual(await validatePacket(same), same);
  const two = splitClaims();
  assert.deepEqual(await validatePacket(two), two);
  two.workshops.reverse();
  assert.deepEqual(await validatePacket(two), two);
  const missing = splitClaims();
  missing.workshops.pop();
  missing.receipts[5] = same.receipts[5];
  await assert.rejects(validatePacket(missing), { code: "settlement" });
  const crossed = splitClaims();
  crossed.receipts[5] = same.receipts[5];
  await assert.rejects(validatePacket(crossed), { code: "settlement" });
  const overwritten = splitClaims();
  overwritten.pending = overwritten.workshops[1].winner;
  overwritten.verdict.next = overwritten.pending.family;
  await assert.rejects(validatePacket(overwritten), { code: "settlement" });
  const repeated = splitClaims();
  repeated.workshops[1].winner = repeated.workshops[0].winner;
  await assert.rejects(validatePacket(repeated), { code: "settlement" });
  const noContact = splitClaims();
  noContact.otherReceivers[0].contact = false;
  await assert.rejects(validatePacket(noContact), { code: "receiver" });
  const shared = splitClaims();
  shared.workshops[1].receiver = 1;
  await assert.rejects(validatePacket(shared), { code: "receiver" });
  assert.deepEqual(await validatePacket(splitClaims()), splitClaims());
});
