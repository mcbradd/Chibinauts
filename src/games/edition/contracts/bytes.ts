import { ContractError, requireThat } from "./validation.ts";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
export const packetLimits = Object.freeze({ bytes: 1048576, stringBytes: 4096, depth: 32 });

/** Format v1 sorts ASCII keys and writes compact UTF-8 JSON. Inspect data
 * descriptors first so a getter or toJSON hook cannot manufacture a record. */
export function canonical(value: unknown): string {
  const pieces: string[] = [];
  const active = new Set<object>();
  let chars = 0;
  function emit(token: string) {
    chars += token.length;
    requireThat(chars <= packetLimits.bytes, "bytes", "length");
    pieces.push(token);
  }
  function visit(x: unknown, depth: number) {
    requireThat(depth <= packetLimits.depth, "bytes", "depth");
    if (x === null || typeof x === "boolean") {
      emit(String(x));
      return;
    }
    if (typeof x === "string") {
      requireThat(
        x.length <= packetLimits.stringBytes &&
          !/[\uD800-\uDFFF]/u.test(x) &&
          encoder.encode(x).length <= packetLimits.stringBytes,
        "bytes",
        "text",
      );
      emit(JSON.stringify(x));
      return;
    }
    if (typeof x === "number") {
      requireThat(Number.isSafeInteger(x) && !Object.is(x, -0), "bytes", "integer");
      emit(String(x));
      return;
    }
    requireThat(typeof x === "object" && !active.has(x), "bytes", "value");
    active.add(x);
    const array = Array.isArray(x);
    requireThat(
      Object.getPrototypeOf(x) === (array ? Array.prototype : Object.prototype),
      "bytes",
      "prototype",
    );
    const keys = Reflect.ownKeys(x);
    const count = array ? x.length : keys.length;
    if (array) requireThat(keys.length === count + 1, "bytes", "sparse array");
    else {
      for (const key of keys) {
        requireThat(
          typeof key === "string" &&
            key.length <= packetLimits.stringBytes &&
            /^[\x20-\x7E]+$/.test(key),
          "bytes",
          "key",
        );
      }
      keys.sort();
    }
    emit(array ? "[" : "{");
    for (let i = 0; i < count; i++) {
      if (i) emit(",");
      const key = array ? String(i) : keys[i];
      const descriptor = Object.getOwnPropertyDescriptor(x, key);
      requireThat(descriptor?.enumerable && "value" in descriptor, "bytes", "data property");
      if (!array) {
        emit(JSON.stringify(key));
        emit(":");
      }
      visit(descriptor.value, depth + 1);
    }
    emit(array ? "]" : "}");
    active.delete(x);
  }
  visit(value, 0);
  const result = pieces.join("");
  requireThat(encoder.encode(result).length <= packetLimits.bytes, "bytes", "UTF-8 length");
  return result;
}

export function readBytes(bytes: Uint8Array, checkRevision: (value: unknown) => void): unknown {
  requireThat(
    bytes instanceof Uint8Array && bytes.byteLength <= packetLimits.bytes,
    "bytes",
    "length",
  );
  let raw: string;
  let value: unknown;
  try {
    raw = decoder.decode(bytes);
    value = JSON.parse(raw);
  } catch {
    throw new ContractError("bytes", "UTF-8 JSON");
  }
  // An unsupported revision may use a different encoding convention.
  checkRevision(value);
  // This also catches duplicate fields and non-minimal decimal or escape forms.
  requireThat(raw === canonical(value), "bytes", "noncanonical");
  return value;
}

/** One synchronous snapshot before any digest yields to another task. */
export function snapshot(value: unknown): unknown {
  return JSON.parse(canonical(value));
}
export function bytesOf(value: unknown): Uint8Array {
  return encoder.encode(canonical(value));
}

export async function sha256(data: string | Uint8Array) {
  const input = typeof data === "string" ? encoder.encode(data) : new Uint8Array(data);
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", input));
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}
export function fingerprint(value: unknown) {
  return sha256(canonical(value));
}
