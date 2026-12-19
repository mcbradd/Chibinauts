import type { SaveRecord } from "./c5.ts";
import { requireThat } from "./validation.ts";

/** Current room context is supplied independently of a restored record. */
export type RestorationContext = { epoch: number; content: string };

export function confirmAuthority(save: SaveRecord, context?: RestorationContext) {
  requireThat(context?.epoch === save.epoch, "epoch", "save");
  requireThat(context.content === save.content, "content", "save");
}

/** The first Edition revision has no predecessor. Never change just a tag:
 * each future non-identity pair needs a parser and reviewed conversion. */
export function currentRevision<T extends { packet: string }>(packet: T, destination: unknown): T {
  requireThat(packet.packet === destination, "version", "unsupported migration");
  return packet;
}
