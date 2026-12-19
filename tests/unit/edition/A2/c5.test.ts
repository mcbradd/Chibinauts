import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, hostile, sample, source } from "./oracle.ts";

boundary(
  "C5",
  (p) => {
    p.timing.resolveStamp = p.timing.stampClose;
  },
  (p) => {
    assert.deepEqual([p.origin, p.aligned.last, p.aligned.D, p.cursor], [2219, 180, 120, 119]);
    assert.deepEqual([p.lastGrant, p.timing.K, p.timing.KClose], [146, 147, 7950]);
    assert.deepEqual([p.requests[0].ingress, p.requests[1].ingress], [6675, 6900]);
    assert.deepEqual(
      [p.timing.stampClose, p.timing.resolveStamp],
      [7300, 13300],
      "shift the ruling only, never the cutoff",
    );
    assert.equal(p.timing.openNext, 13350);
    assert.equal(p.timing.resolveK, 13950);
  },
  "stop",
);

boundary(
  "save",
  (p) => {
    p.reserved = 1;
  },
  (p) => {
    assert.equal(p.common, "Orders");
    assert.deepEqual(
      [p.tick, p.remaining, p.reserved, p.debits],
      [0, 900, 0, 0],
      "a new room cannot retain an unshared partial Lock",
    );
    assert.deepEqual(p.accepted, [1, 3]);
  },
  "save",
);

boundary(
  "lock",
  (p) => {
    p.retryDebit = 1;
  },
  (p) => {
    assert.deepEqual(
      [p.reserved, p.debit, p.retryDebit, p.remaining, p.claim],
      [1, 1, 0, 0, "lost"],
      "a lost claim neither refunds nor repeats a paid trip",
    );
  },
  "lock",
);

hostile("C5", [
  [
    "a second time origin",
    "stop",
    (p) => {
      p.origin++;
    },
  ],
  [
    "loss of the last unshifted grant",
    "stop",
    (p) => {
      p.lastGrant--;
    },
  ],
  [
    "a grant instead of the notice",
    "stop",
    (p) => {
      p.timing.K = p.lastGrant;
    },
  ],
  [
    "frozen world already past D",
    "stop",
    (p) => {
      p.cursor++;
    },
  ],
  [
    "first resumed motion one tick late",
    "stop",
    (p) => {
      p.timing.resumeD += 50;
    },
  ],
  [
    "an altered original close",
    "stop",
    (p) => {
      p.closes[14]++;
    },
  ],
  [
    "host input advantage",
    "stop",
    (p) => {
      p.timing.hostIngress--;
    },
  ],
  [
    "no fresh timing epoch",
    "stop",
    (p) => {
      p.timing.nextEpoch--;
    },
  ],
  [
    "a seat without its seal",
    "seal",
    (p) => {
      p.seats[0].verified = false;
    },
  ],
  [
    "missing K slot",
    "seal",
    (p) => {
      p.seats.pop();
    },
  ],
  [
    "late seal acknowledgment",
    "seal",
    (p) => {
      p.seats[0].ack = p.timing.ackBefore;
    },
  ],
  [
    "rebound seat under old roster",
    "seal",
    (p) => {
      p.seats[1].generation++;
    },
  ],
  [
    "vacancy inferred from a later gap",
    "seal",
    (p) => {
      p.occupant.emergency = true;
    },
  ],
  [
    "confirmation after the absolute deadline",
    "custody",
    (p) => {
      p.requests[1].ingress = 7300;
    },
  ],
  [
    "ingress before sample",
    "custody",
    (p) => {
      p.requests[0].ingress = 6674;
    },
  ],
  [
    "altered payload in custody",
    "custody",
    (p) => {
      p.requests[0].payload += "x";
    },
  ],
  [
    "private receipt already spends",
    "custody",
    (p) => {
      p.requests[0].custody.delta--;
    },
  ],
  [
    "watchdog moved by the stop",
    "custody",
    (p) => {
      p.requests[0].watchdog += 6000;
    },
  ],
  [
    "two final answers",
    "custody",
    (p) => {
      p.requests.push(p.requests[0]);
    },
  ],
  [
    "repeated spend",
    "custody",
    (p) => {
      p.requests[1].retryDelta = -1;
    },
  ],
  [
    "unproved restart cadence",
    "stop",
    (p) => {
      p.displacement--;
    },
  ],
]);

hostile("lock", [
  [
    "cutoff equality",
    "lock",
    (p) => {
      p.ingress = p.originalDeadline;
    },
  ],
  [
    "ingress from an earlier tick",
    "lock",
    (p) => {
      p.ingress = 40000;
    },
  ],
  [
    "a 901st Orders tick",
    "range",
    (p) => {
      p.tick = 900;
    },
  ],
  [
    "nonzero rejected spend",
    "lock",
    (p) => {
      p.intact = false;
      p.receipt = "refused";
    },
  ],
  [
    "offer removed without a fresh Lock",
    "lock",
    (p) => {
      p.receipt = "preview";
    },
  ],
  [
    "a debit inconsistent with the trip",
    "lock",
    (p) => {
      p.debit = 0;
    },
  ],
  [
    "a fifth Fare",
    "range",
    (p) => {
      p.balance = 5;
    },
  ],
]);

hostile("save", [
  [
    "last recap page corrupted",
    "integrity",
    (p) => {
      p.pages[2].text += "!";
    },
  ],
  [
    "a lost last page",
    "integrity",
    (p) => {
      p.pages.pop();
    },
  ],
  [
    "a stale namespace",
    "version",
    (p) => {
      p.save = "gtfm-edition-save-v0";
    },
  ],
  [
    "reassigned human seat",
    "save",
    (p) => {
      p.accepted[1] = 4;
    },
  ],
  [
    "verified participant controlled by CPU",
    "save",
    (p) => {
      p.cpu[0] = 1;
    },
  ],
  [
    "no accepted host controls",
    "save",
    (p) => {
      p.accepted.shift();
    },
  ],
  [
    "branch cycle",
    "save",
    (p) => {
      p.branch = p.parent;
    },
  ],
  ["pending paid route on replay", "save", (p) => Object.assign(p, { locks: [45] })],
  [
    "old cues played on resume",
    "save",
    (p) => {
      p.oldCues = 1;
    },
  ],
  [
    "original Fare-cap failure",
    "range",
    (p) => {
      p.fares = 9;
    },
  ],
]);

test("Clock evidence follows the common Rooms and Wire trace, without relying on Scribe intervals", async () => {
  const { validatePacket } = await api();
  const a = sample("C5");
  for (const owner of ["Rooms", "Wire"]) {
    const proof = source(`A2.C5.${owner}`);
    assert.deepEqual(a.aligned, proof.input.aligned);
    assert.deepEqual(a.timing, proof.expected.aligned);
  }
  const decline = sample("lock");
  const rejected = {
    ...decline,
    intact: false,
    receipt: "refused",
    editable: true,
    reserved: 0,
    debit: 0,
    claim: null,
    mark: null,
    remaining: 1,
  };
  assert.deepEqual(await validatePacket(rejected), rejected);
  const stopped = sample("C5");
  stopped.requests[0].final = "interrupted";
  stopped.requests[0].delta = 0;
  const request = stopped.requests[0];
  request.at = request.watchdog;
  assert.deepEqual(await validatePacket(stopped), stopped);
  request.at++;
  await assert.rejects(validatePacket(stopped), { code: "custody" });
});

test("restoration checks the authority context and the latest common Journey milestone", async () => {
  const { migratePacket, validatePacket } = await api();
  const v = sample("save");
  await assert.rejects(migratePacket(v, "C5.v1", { epoch: 8, content: v.content }), {
    code: "epoch",
  });
  await assert.rejects(migratePacket(v, "C5.v1", { epoch: 7, content: "a".repeat(64) }), {
    code: "content",
  });
  await assert.rejects(migratePacket(v, "C5.v1"), { code: "epoch" });
  const live = { ...v, mode: "rejoin", tick: 824, remaining: 76, locks: [45], reserved: 1 };
  assert.deepEqual(await validatePacket(live), live);
  const reveal = { ...v, common: "reveal", remaining: 0, locks: [1, 2, 3, 4, 5, 6], debits: 1 };
  assert.deepEqual(await validatePacket(reveal), reveal);
  const settled = { ...reveal, common: "settled", debits: 0 };
  assert.deepEqual(await validatePacket(settled), settled);
  await assert.rejects(validatePacket({ ...settled, debits: 1 }), { code: "save" });
  await assert.rejects(validatePacket({ ...live, remaining: 900 }), { code: "save" });
});
