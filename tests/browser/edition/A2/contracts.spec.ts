import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { build } from "vite";

type PublicContracts = typeof import("../../../../src/games/edition/contracts/index.ts");

test("Edition handoff | the isolated production codec interoperates with Node at the preview subpath", async ({
  page,
}) => {
  // No alternate app entry, public test URL or fixture added to dist.
  const built = await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    base: "/GTFM_Party/",
    build: {
      write: false,
      lib: {
        entry: "src/games/edition/contracts/index.ts",
        formats: ["iife"],
        name: "EditionContractProbe",
      },
    },
  });
  const output = Array.isArray(built) ? built[0] : built;
  if (!("output" in output)) throw new Error("a single build is required");
  const entries = output.output.filter((asset) => asset.type === "chunk" && asset.isEntry);
  expect(entries).toHaveLength(1);
  const entry = entries[0];
  if (entry.type !== "chunk") throw new Error("expected JS bundle");
  const vectors = JSON.parse(readFileSync("scripts/edition/cases/A2/vectors.json", "utf8"));
  const { packets } = JSON.parse(readFileSync("scripts/edition/cases/A2/manifest.json", "utf8"));
  const probes = structuredClone(vectors);
  probes.C1.sample.proof = probes.C1.sample.grant.original;
  probes.C2.views.Index.pop();
  probes.C3.orders[3].debit = 0;
  probes.C4.event.parents.pop();
  probes.C5.requests[0].retryDelta = -1;
  probes.C6.expired.mark = "Millwater";
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./?classic");
  await expect(page.locator("body")).toHaveAttribute("data-scene", "ready");
  expect(new URL(page.url()).pathname).toBe("/GTFM_Party/");
  expect(await page.evaluate(() => "EditionContractProbe" in window)).toBe(false);
  await page.addScriptTag({ content: entry.code });
  const decoded = await page.evaluate(
    async ({ records, attacks }) => {
      const codec = (window as unknown as { EditionContractProbe: PublicContracts })
        .EditionContractProbe;
      const reads: Record<string, string> = {};
      const denied: string[] = [];
      const superseded: string[] = [];
      for (const [id, text] of Object.entries(records)) {
        const fromNode = await codec.decodePacket(new TextEncoder().encode(text));
        for (const evidence of [undefined, 1, 2, 3, 5])
          try {
            const obsolete: Record<string, unknown> = { ...fromNode, evidence };
            if (evidence === undefined) delete obsolete.evidence;
            await codec.migratePacket(obsolete, fromNode.packet);
          } catch (error) {
            superseded.push((error as { code: string }).code);
          }
        reads[id] = new TextDecoder("utf-8", { fatal: true }).decode(
          await codec.encodePacket(fromNode),
        );
      }
      for (const attack of attacks) {
        try {
          await codec.encodePacket(attack);
        } catch (error) {
          denied.push((error as { code: string }).code);
        }
      }
      return { reads, denied, superseded };
    },
    {
      records: Object.fromEntries(
        Object.entries(vectors).map(([id, v]) => [id, JSON.stringify(v)]),
      ),
      attacks: [probes.C1, probes.C2, probes.C3, probes.C4, probes.C5, probes.C6],
    },
  );
  expect(decoded.superseded).toEqual(Array(5 * Object.keys(vectors).length).fill("version"));
  expect(decoded.denied).toEqual([
    "comparison",
    "recipe",
    "travel",
    "cause",
    "custody",
    "fallback",
  ]);
  for (const packet of packets) {
    for (const { name, bytes, sha256 } of packet.fixtures) {
      const raw = decoded.reads[name];
      expect(JSON.parse(raw)).toEqual(vectors[name]);
      expect(Buffer.byteLength(raw)).toBe(bytes);
      expect(createHash("sha256").update(raw).digest("hex")).toBe(sha256);
    }
  }
  await expect(page).toHaveTitle("GTFM_Party");
  expect(errors).toEqual([]);
});
