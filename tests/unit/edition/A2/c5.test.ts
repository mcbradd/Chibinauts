import assert from "node:assert/strict";
import { test } from "node:test";
import { api, boundary, control, digest, hostile, sample, saveDigest, source } from "./oracle.ts";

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

hostile("C5", [
  [
    "a second stamp by the same guest under a fresh request ID",
    "custody",
    (p) => {
      const other = structuredClone(p.requests[1]);
      other.id = other.custody.id = 22;
      p.requests.push(other);
    },
  ],
  [
    "a double-priced Run stamp",
    "custody",
    (p) => {
      p.requests[0].price = 2;
      p.requests[0].delta = -2;
    },
  ],
]);
test("a distinct payload cannot consume a second slot on the same seat, but another seat may submit", async () => {
  const { validatePacket } = await api();
  const p = sample("C5");
  const other = structuredClone(p.requests[1]);
  other.id = other.custody.id = 22;
  other.payload = "another stamp";
  other.custody.payloadDigest = digest(other.payload);
  p.requests.push(other);
  await assert.rejects(validatePacket(p), { code: "custody" });
  other.seat = 4;
  assert.deepEqual(await validatePacket(p), p);
});
hostile("lock", [
  [
    "a paid stationary Workshop claim",
    "lock",
    (p) => {
      p.proposed = ["S.w"];
    },
  ],
  [
    "a paid loop returning to the origin",
    "lock",
    (p) => {
      p.proposed = ["S.w", "S.l", "S.w"];
    },
  ],
  [
    "a repeated intermediate stop",
    "lock",
    (p) => {
      p.proposed = ["S.b", "S.l", "S.l", "S.w"];
    },
  ],
]);
control(
  "revision 2 save authority",
  sample("save"),
  (p) => {
    p.branch++;
  },
  (p) => {
    assert.equal(
      digest(JSON.stringify(p)),
      saveDigest,
      "unchanged page root cannot authorize a different save",
    );
  },
);
test("a trusted restore binds the complete record independently of the page root", async () => {
  const { migratePacket, validatePacket } = await api();
  const p = sample("save");
  const authority = { epoch: p.epoch, content: p.content, saveDigest };
  assert.deepEqual(await migratePacket(p, p.packet, authority), p);
  await assert.rejects(migratePacket(p, p.packet, { epoch: p.epoch, content: p.content }), {
    code: "authority",
  });
  for (const change of [
    { host: 1 },
    { humans: [1, 3, 6] },
    { bindings: [1, 2, 3, 4, 5, 7] },
    { branch: 19 },
    { parent: 16 },
    { fares: 3 },
    { accepted: [3, 5], cpu: [1, 2, 4, 6] },
  ]) {
    const forged = { ...p, ...change };
    assert.deepEqual(await validatePacket(forged), forged);
    await assert.rejects(migratePacket(forged, p.packet, authority), { code: "authority" });
  }
  const independent = { ...authority, saveDigest: "0".repeat(64) };
  await assert.rejects(migratePacket(p, p.packet, independent), { code: "authority" });
  const pending = migratePacket(p, p.packet, authority);
  authority.saveDigest = "0".repeat(64);
  assert.deepEqual(await pending, p);
});
