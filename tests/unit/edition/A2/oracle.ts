import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import inventory from "../../../../scripts/edition/cases/A2/manifest.json" with { type: "json" };
import vectors from "../../../../scripts/edition/cases/A2/vectors.json" with { type: "json" };

// JSON inference produces separate arrays per family, including never[]
// for no prerequisites. Preserve the union of all observed member fields.
type PacketRow = (typeof inventory.packets)[number];
type Member = PacketRow["members"][number];
const manifest: Omit<typeof inventory, "packets"> & {
  packets: Array<
    Omit<PacketRow, "members" | "requires"> & { members: Member[]; requires: string[] }
  >;
} = inventory;

export { manifest, vectors };
export const manifestDigest = "3e4eb693c27cf505a5408460a0e137824ffaae11480fe803bf1bae45676942dc";
// Independent, sorted reference digests. A record cannot authorize itself.
export const saveDigest = "39822c831b67ce36fa4a16643c7f3cfc98582f5056430b25c9e627a0b95cf9ca";
export const atlasDigest = "7e56bf86cc0fc39d1dd735c3793bf0e1c4cfbb525f1a912a2e881adeab45b4ef";
export const digest = (b: Uint8Array | string) => createHash("sha256").update(b).digest("hex");
export const api = () => import("../../../../src/games/edition/contracts/index.ts");
export type Example = keyof typeof vectors;
type Value<K extends Example> = (typeof vectors)[K];
export function sample<K extends Example>(key: K): Value<K> {
  return structuredClone(vectors[key]);
}
export function source(id: string) {
  const row = manifest.packets.flatMap((p) => p.members).find((m) => m.id === id);
  assert(row);
  return JSON.parse(readFileSync(row.path, "utf8"));
}

// The hand-authored reference records are already ordered. This reader does
// not call a packet writer or sort values returned by the implementation.
export function reference(key: Example) {
  const raw = Buffer.from(JSON.stringify(vectors[key]), "utf8");
  const row = manifest.packets.flatMap((p) => p.fixtures).find((f) => f.name === key);
  assert(row);
  assert.equal(raw.length, row.bytes);
  assert.equal(digest(raw), row.sha256);
  return raw;
}

export function control<T>(
  label: string,
  value: T,
  damage: (copy: T) => void,
  read: (candidate: T) => void,
) {
  test(`A2 control ${label}`, () => {
    read(value);
    const changed = structuredClone(value);
    damage(changed);
    assert.notDeepEqual(changed, value);
    assert.throws(() => read(changed), { name: "AssertionError" });
    read(structuredClone(value));
  });
  // The explicit calibration run feeds the same reader a plausible bad
  // observation. Ordinary runs retain the successful reading and disproof.
  test(`A2 witness ${label}`, () => {
    const observed = structuredClone(value);
    if (process.env.A2_DISPROVE === "1") damage(observed);
    read(observed);
  });
}

export function boundary<K extends Example>(
  key: K,
  damage: (p: Value<K>) => void,
  read: (p: Value<K>) => void,
  code: string,
) {
  const raw = reference(key);
  const v = vectors[key];
  control(key, v, damage, read);
  test(`${key} consumer reads the independent bytes, reconstructs and writes them exactly`, async () => {
    const { encodePacket, decodePacket, validatePacket, migratePacket } = await api();
    const out = await decodePacket(raw);
    assert.deepEqual(out, v);
    read(out as unknown as Value<K>);
    const unsorted = Object.fromEntries(Object.entries(v).reverse());
    assert.deepEqual(await validatePacket(unsorted), v);
    const bytes = await encodePacket(unsorted);
    assert(bytes instanceof Uint8Array);
    assert.deepEqual(Buffer.from(bytes), raw);
    assert.deepEqual(
      await migratePacket(v, v.packet, {
        epoch: vectors.save.epoch,
        content: vectors.C1.content,
        saveDigest,
      }),
      v,
    );
    const { evidence, ...prior } = v;
    assert.equal(evidence, 2);
    for (const obsolete of [prior, { ...prior, evidence: 1 }]) {
      await assert.rejects(encodePacket(obsolete), { code: "version" });
      await assert.rejects(decodePacket(Buffer.from(JSON.stringify(obsolete))), {
        code: "version",
      });
      await assert.rejects(migratePacket(obsolete, v.packet), { code: "version" });
    }
    const wrong = v.packet.replace(".v1", ".v2");
    await assert.rejects(migratePacket(v, wrong), { code: "version" });
    await assert.rejects(migratePacket({ ...v, packet: wrong }, v.packet), { code: "version" });
    await assert.rejects(encodePacket({ ...v, extra: true }), { code: "shape" });
    const bad = sample(key);
    damage(bad);
    await assert.rejects(encodePacket(bad), { code });
    await assert.rejects(decodePacket(Buffer.from(JSON.stringify(bad))), { code });
    await assert.rejects(migratePacket(bad, v.packet), { code });
  });
}

export function hostile<K extends Example>(
  key: K,
  rows: [string, string, (p: Value<K>) => void][],
) {
  for (const [label, code, damage] of rows) {
    test(`${key} refuses ${label}`, async () => {
      const { validatePacket, encodePacket } = await api();
      const good = sample(key);
      const valid = await validatePacket(good);
      assert.deepEqual(valid, vectors[key]);
      const bad = sample(key);
      damage(bad);
      assert.notDeepEqual(bad, vectors[key]);
      await assert.rejects(validatePacket(bad), { code });
      await assert.rejects(encodePacket(bad), { code });
      assert.deepEqual(await validatePacket(good), vectors[key]);
    });
  }
}
