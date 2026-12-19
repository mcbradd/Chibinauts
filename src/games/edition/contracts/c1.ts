import { wireRegistry } from "../data/registry/index.ts";
import { canonical, fingerprint, sha256, snapshot } from "./bytes.ts";
import {
  choice,
  evidence,
  flag,
  hash,
  id,
  integer,
  list,
  type Parsed,
  requireThat,
  shape,
  shortId,
  text,
  u32,
} from "./validation.ts";

export const editionVersion = Object.freeze({
  protocol: "edition-v1",
  room: "gtfm-edition-v1-",
  save: "gtfm-edition-save-v1",
});
const release = shape({
  app: text,
  build: text,
  catalog: text,
  data: text,
  engine: text,
  protocol: text,
  receipt: text,
  rights: text,
  room: text,
  rules: text,
  save: text,
  sha: text,
  source: text,
  survey: text,
  time: text,
});
const grant = shape({ id, owner: id, confirmation: id, original: hash });
const refs = shape({
  direction: integer(0, 1),
  form: id,
  lane: shortId,
  operation: shortId,
  part: id,
  sense: shortId,
});
export const streams = shape({
  atlas: u32,
  behavior: u32,
  bots: u32,
  decoration: u32,
  relationships: u32,
  terrain: u32,
});
const domain = choice("atlas", "behavior", "bots", "decoration", "relationships", "terrain");
export type Stream = Parsed<typeof domain>;

const pageNames = ["boards", "catalogue", "plates", "presentation", "receivers", "rules"];
const page = shape({ name: text, text, sha256: hash });
const credit = shape({ author: text, source: text, terms: text });
const sample = shape({
  id,
  kind: choice("wish", "swap", "foil", "card"),
  slug: text,
  comparison: text,
  eligible: flag,
  grant,
  proof: hash,
});
const schema = shape({
  evidence,
  packet: choice("C1.v1"),
  release,
  registry: wireRegistry,
  refs,
  credit,
  pages: list(page),
  fileManifest: hash,
  content: hash,
  receipt: hash,
  sample,
  seed: u32,
  streams,
});
export type ReleasePacket = Parsed<typeof schema>;
export type ReleaseTrust = Pick<ReleasePacket, "release" | "content" | "receipt"> & {
  grant: ReleasePacket["sample"]["grant"];
};

/** Counter-based streams share a seed but no mutable draw position. The first
 * eight hex digits are exactly the first unsigned big-endian 32-bit word. */
export async function drawWord(seed: unknown, name: unknown, index: unknown): Promise<number> {
  const hex = await fingerprint([
    "C1.v1",
    u32(seed, "seed"),
    domain(name, "stream"),
    u32(index, "index"),
  ]);
  return Number.parseInt(hex.slice(0, 8), 16);
}

function checkRelease({ release: r, credit, pages, registry, refs, sample: s }: ReleasePacket) {
  for (const [key, value] of Object.entries(editionVersion)) {
    requireThat(r[key as keyof typeof editionVersion] === value, "version", key);
  }
  requireThat(/^[a-f0-9]{40}$/.test(r.sha), "release", "Git revision");
  requireThat(
    Number.isFinite(Date.parse(r.time)) && new Date(r.time).toISOString() === r.time,
    "release",
    "UTC build time",
  );
  requireThat(/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(r.app), "release", "app");
  for (const tag of Object.values(r))
    requireThat(
      tag.trim() === tag && tag.length > 0 && !/[\r\n]/.test(tag),
      "release",
      "version field",
    );
  for (const field of Object.values(credit)) requireThat(field.trim(), "release", "credit");
  requireThat(
    pages.length === pageNames.length &&
      pages.every((p, i) => p.name === pageNames[i] && p.text.length > 0),
    "release",
    "page coverage",
  );
  for (const space of ["sense", "operation", "form", "part", "lane"] as const) {
    requireThat(
      registry.entries.some((row) => row.space === space && row.id === refs[space] && !row.retired),
      "registry",
      space,
    );
  }
  const space = s.kind === "card" ? "card" : "brief";
  const row = registry.entries.find((e) => e.space === space && e.id === s.id);
  requireThat(
    row && row.key === s.slug && /^press-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.slug),
    "comparison",
    "slug",
  );
  requireThat(!row.retired || !s.eligible, "comparison", "withdrawn");
  requireThat(s.comparison.trim(), "comparison", "empty comparison");
}

/** All mutable gameplay state (including stream cursors) is outside the
 * published content identity. The build receipt binds the release separately. */
export async function readRelease(value: unknown): Promise<ReleasePacket> {
  const p = schema(value, "C1");
  checkRelease(p);
  const { sample, credit, registry, refs, release } = p;
  const current = await sha256(sample.comparison);
  // A new page can retain historical evidence but cannot inherit eligibility.
  requireThat(
    sample.proof === current || (!sample.eligible && sample.proof === sample.grant.original),
    "comparison",
    "fresh proof",
  );
  const pages = await Promise.all(
    p.pages.map(async (page) => {
      const actual = await sha256(page.text);
      requireThat(page.sha256 === actual, "integrity", "page");
      return [page.name, actual];
    }),
  );
  const fileManifest = await fingerprint(pages);
  requireThat(p.fileManifest === fileManifest, "integrity", "file manifest");
  const content = await fingerprint({ fileManifest, credit, registry, refs, sample });
  requireThat(p.content === content, "integrity", "content");
  requireThat(p.receipt === (await fingerprint([content, release])), "integrity", "build receipt");
  return p;
}

/** Compare with independent release authority and the original reservation.
 * A self-consistent candidate by itself cannot authorize a replacement. */
export async function verifyRelease(value: unknown, expected: ReleaseTrust) {
  const trust = shape({ release, content: hash, receipt: hash, grant })(
    snapshot(expected),
    "authority",
  );
  const p = await readRelease(snapshot(value));
  requireThat(canonical(p.sample.grant) === canonical(trust.grant), "comparison", "changed grant");
  requireThat(
    canonical(p.release) === canonical(trust.release) &&
      p.content === trust.content &&
      p.receipt === trust.receipt,
    "release",
    "authority mismatch",
  );
  return p;
}
