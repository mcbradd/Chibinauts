import { bytesOf, readBytes, snapshot } from "./bytes.ts";
import { type ReleasePacket, readRelease } from "./c1.ts";
import { type RecipePacket, readRecipe } from "./c2.ts";
import { type AtlasPacket, readAtlas } from "./c3.ts";
import { readSimulation, type SimulationPacket } from "./c4.ts";
import { type AuthorityPacket, readAuthority } from "./c5.ts";
import { type DecisionPacket, readDecision } from "./c6.ts";
import { checkManifest, type Published } from "./manifest.ts";
import { confirmAuthority, currentRevision, type RestorationContext } from "./migration.ts";
import { ContractError, evidenceRevision, record } from "./validation.ts";

export {
  appendId,
  checkRegistry,
  type Namespace,
  type Registry,
  type RegistryEntry,
  resolveId,
  retireId,
} from "../data/registry/index.ts";
export { packetLimits } from "./bytes.ts";
export {
  drawWord,
  editionVersion,
  type ReleasePacket,
  type ReleaseTrust,
  type Stream,
  verifyRelease,
} from "./c1.ts";
export type { CueSignal, RecipePacket } from "./c2.ts";
export type { AtlasPacket, Opening, TravelOrder } from "./c3.ts";
export { type JoinTargets, type SeatCommand, type SimulationPacket, verifyJoin } from "./c4.ts";
export type { AuthorityPacket, SaveRecord, StopRecord } from "./c5.ts";
export { type DecisionPacket, type Terms, verifyDecision } from "./c6.ts";
export type { Observation, Published } from "./manifest.ts";
export { affectedPackets } from "./manifest.ts";
export type { RestorationContext } from "./migration.ts";
export { ContractError } from "./validation.ts";

export type Packet =
  ReleasePacket | RecipePacket | AtlasPacket | SimulationPacket | AuthorityPacket | DecisionPacket;

function checkRevision(value: unknown): asserts value is Record<string, unknown> {
  record(value, "packet");
  if (value.evidence !== evidenceRevision) throw new ContractError("version", "evidence");
}

async function readPacket(value: unknown): Promise<Packet> {
  checkRevision(value);
  switch (value.packet) {
    case "C1.v1":
      return readRelease(value);
    case "C2.v1":
      return readRecipe(value);
    case "C3.v1":
      return readAtlas(value);
    case "C4.v1":
      return readSimulation(value);
    case "C5.v1":
      return readAuthority(value);
    case "C6.v1":
      return readDecision(value);
    default:
      throw new ContractError("version", "packet");
  }
}

export async function validatePacket(value: unknown): Promise<Packet> {
  return readPacket(snapshot(value));
}

export async function encodePacket(value: unknown): Promise<Uint8Array> {
  return bytesOf(await validatePacket(value));
}

export async function decodePacket(bytes: Uint8Array): Promise<Packet> {
  return readPacket(readBytes(bytes, checkRevision));
}

export async function migratePacket(
  value: unknown,
  destination: unknown,
  context?: RestorationContext,
): Promise<Packet> {
  const authority = context === undefined ? undefined : { ...context };
  const packet = currentRevision(await validatePacket(value), destination);
  if (packet.packet === "C5.v1" && packet.kind === "save")
    await confirmAuthority(packet, authority);
  return packet;
}

export function verifyManifest(manifest: unknown, published: Published, trustedDigest: string) {
  return checkManifest(manifest, published, trustedDigest, validatePacket);
}
