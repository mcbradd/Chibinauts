import assert from "node:assert/strict";
import { test } from "node:test";
import { api, atlasDigest, boundary, control, digest, hostile, sample, source } from "./oracle.ts";

boundary(
  "C6",
  (p) => {
    p.expired.mark = "Millwater";
  },
  (p) => {
    assert.deepEqual(
      [p.expired.arrival, p.expired.district, p.expired.mark, p.expired.spent],
      ["Twin Pipes", "Millwater", "Sail", 0],
      "district cannot replace the voted supply mark",
    );
    assert.deepEqual(p.expired.route, ["B.s", "M.s"]);
    assert.deepEqual(
      [p.travelOnly.priceFare, p.travelOnly.next, p.travelOnly.locked],
      [1, "Lock", false],
    );
    assert.deepEqual(
      p.outcomes.map((o) => [o.request, o.delta]),
      [
        [31, 0],
        [31, 0],
        [31, -1],
      ],
    );
  },
  "fallback",
);

hostile("C6", [
  [
    "offer withdrawal reprices trip",
    "quote",
    (p) => {
      p.travelOnly.priceFare = 0;
    },
  ],
  [
    "a withdrawn offer still locks",
    "quote",
    (p) => {
      p.travelOnly.locked = true;
    },
  ],
  [
    "a changed destination on withdrawal",
    "quote",
    (p) => {
      p.travelOnly.route.pop();
    },
  ],
  [
    "a stale quote revision",
    "quote",
    (p) => {
      p.travelOnly.revision--;
    },
  ],
  [
    "hidden cost when optional prose is off",
    "quote",
    (p) => {
      p.quote.after++;
    },
  ],
  [
    "invalid offer still reserves",
    "quote",
    (p) => {
      p.refusal.reserved++;
    },
  ],
  [
    "no reason to recover",
    "quote",
    (p) => {
      p.refusal.recovery = "";
    },
  ],
  [
    "deadline moves on input switch",
    "quote",
    (p) => {
      p.travelOnly.deadline++;
    },
  ],
  [
    "published landmark becomes an automatic Hold",
    "fallback",
    (p) => {
      p.expired.action = "Hold";
      p.expired.route.pop();
    },
  ],
  [
    "unoffered Hold with zero movement",
    "fallback",
    (p) => {
      p.fallback.route.pop();
      p.expired.route.pop();
    },
  ],
  [
    "a draft is posted on expiry",
    "fallback",
    (p) => {
      p.expired.submittedWord = true;
    },
  ],
  [
    "a repeated purchase",
    "decision",
    (p) => {
      p.controls.sends++;
    },
  ],
  [
    "direct switching sends without release",
    "decision",
    (p) => {
      p.controls.release = p.controls.armed;
    },
  ],
  [
    "early arming before paint",
    "decision",
    (p) => {
      p.controls.paint = 899;
    },
  ],
  [
    "held confirmation dispatched",
    "decision",
    (p) => {
      p.controls.held = true;
    },
  ],
  [
    "binding changed after review",
    "decision",
    (p) => {
      p.controls.actual.binding++;
    },
  ],
  [
    "price changed after review",
    "decision",
    (p) => {
      p.controls.actual.price++;
    },
  ],
  [
    "target changed after review",
    "decision",
    (p) => {
      p.controls.actual.target++;
    },
  ],
  [
    "execution precedes readiness",
    "decision",
    (p) => {
      p.controls.execution = 894;
    },
  ],
  [
    "reserved on private custody",
    "decision",
    (p) => {
      p.outcomes[0].reserved = 1;
    },
  ],
  [
    "pending ID changed with input",
    "decision",
    (p) => {
      p.outcomes[1].request++;
    },
  ],
  [
    "draft leaked to rival",
    "shape",
    (p) => Object.assign(p.publicBeforeReveal, { draft: "private" }),
  ],
  [
    "second debit on retry",
    "decision",
    (p) => {
      p.retryDelta = -1;
    },
  ],
  [
    "composition callback applied after exit",
    "focus",
    (p) => {
      p.exit.applied = true;
    },
  ],
  [
    "revocation permits unsafe force",
    "focus",
    (p) => {
      p.exit.force = true;
    },
  ],
  [
    "held movement admitted at emergency opening",
    "focus",
    (p) => {
      p.exit.fresh = p.exit.open;
    },
  ],
  [
    "focus returned to a displaced element",
    "focus",
    (p) => {
      p.exit.restoredFocus = "deleted";
    },
  ],
]);

test("the old switching gesture is consumed but a later deliberate Lock remains available", async () => {
  const { validatePacket } = await api();
  const v = sample("C6");
  const direct = source("A2.C6.Scribe").expected.switch.commitment.direct;
  assert.deepEqual(direct.dispatchedOn, ["fresh-confirmation"]);
  assert.deepEqual(v.expired, source("A2.C6.Layout").expected.expired);
  const navigated = {
    ...v,
    controls: { ...v.controls, guard: null, release: null, navigate: 896, paint: 897 },
  };
  assert.deepEqual(await validatePacket(navigated), navigated);
  const pending = {
    ...v,
    controls: {
      ...v.controls,
      action: "await original",
      sends: 0,
      armed: null,
      execution: null,
      ack: null,
    },
  };
  assert.deepEqual(await validatePacket(pending), pending);
  const lost = structuredClone(pending);
  lost.outcomes[0].request = 99;
  await assert.rejects(validatePacket(lost), { code: "decision" });
});

hostile("C6", [
  [
    "a paid stationary Workshop mirrored after withdrawal",
    "quote",
    (p) => {
      p.quote.route = p.travelOnly.route = ["M.w"];
    },
  ],
  [
    "impossible free tolls copied into expiry",
    "fallback",
    (p) => {
      p.fallback.tolls = p.expired.tolls = 2;
    },
  ],
  [
    "an unauthorized Set disguised as a timeout",
    "fallback",
    (p) => {
      p.expired.claim = p.fallback.claim = "Set";
      p.view.timeout = p.view.timeout.replace("No claim", "Set");
      p.expired.public = p.expired.public.replace("No claim", "Set");
    },
  ],
  [
    "a rewritten destination copied into both quotes",
    "quote",
    (p) => {
      p.quote.arrival = p.travelOnly.arrival = "Twin Pipes";
    },
  ],
  [
    "a fabricated Gear vote on the same site",
    "fallback",
    (p) => {
      p.fallback.mark = p.expired.mark = "Gear";
      p.view.timeout = p.view.timeout.replace("Sail", "Gear");
      p.expired.public = p.expired.public.replace("Sail", "Gear");
    },
  ],
  [
    "a contradictory district surviving Travel only",
    "quote",
    (p) => {
      p.travelOnly.district = "Bell Cavern";
    },
  ],
  [
    "no distinct time for a fresh emergency press",
    "focus",
    (p) => {
      p.exit.close = 74;
      p.exit.force = true;
      p.exit.revoked = p.exit.missingClosure = false;
    },
  ],
]);
control(
  "revision 2 signed terrain",
  sample("C6"),
  (p) => {
    p.atlas.sites[1].mark = "Gear";
  },
  (p) => {
    assert.equal(
      digest(JSON.stringify(p.atlas)),
      atlasDigest,
      "site truth comes from the accepted Hanging Line table",
    );
    assert.deepEqual(
      p.atlas.sites.map((s) => [s.id, s.name, s.mark]),
      [
        ["B.s", "Split Hammer", "Sail"],
        ["M.s", "Twin Pipes", "Sail"],
        ["M.w", "Axle Room", "Sail"],
      ],
    );
  },
);
test("a replacement survey may be internally consistent but cannot authorize its own change", async () => {
  const { verifyDecision, validatePacket } = await api();
  const p = sample("C6");
  assert.deepEqual(await verifyDecision(p, atlasDigest), p);
  p.atlas.sites[1].mark = p.fallback.mark = p.expired.mark = "Gear";
  p.view.timeout = p.view.timeout.replace("Sail", "Gear");
  p.expired.public = p.expired.public.replace("Sail", "Gear");
  await assert.rejects(validatePacket(p), { code: "integrity" });
  p.atlasDigest = digest(JSON.stringify(p.atlas));
  assert.deepEqual(await validatePacket(p), p);
  await assert.rejects(verifyDecision(p, atlasDigest), { code: "authority" });
});
test("the published alarm admits S itself and requires thirty usable ticks plus uncertainty", async () => {
  const { validatePacket } = await api();
  const p = sample("C6"),
    e = p.exit;
  const offer = source("A2.C5.Safety").input.offer;
  assert.deepEqual(
    [e.warningAt, e.open, e.close, e.uncertainty],
    [offer.U, offer.O, offer.S, offer.uncertainty],
  );
  e.fresh = e.close;
  e.force = true;
  e.missingClosure = e.revoked = false;
  assert.deepEqual(await validatePacket(p), p);
  e.uncertainty = 15;
  assert.deepEqual(await validatePacket(p), p);
  e.uncertainty++;
  await assert.rejects(validatePacket(p), { code: "focus" });
  e.uncertainty = 0;
  e.open--;
  await assert.rejects(validatePacket(p), { code: "focus" });
  e.open++;
  e.fresh++;
  await assert.rejects(validatePacket(p), { code: "focus" });
});
