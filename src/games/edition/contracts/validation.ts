/** A refusal identifies the violated contract without including private payloads. */
export class ContractError extends Error {
  constructor(code: string, field: string) {
    super(`${code} at ${field}`);
    this.name = "ContractError";
    this.code = code;
  }
  readonly code: string;
}

export function requireThat(ok: unknown, code: string, field: string): asserts ok {
  if (!ok) throw new ContractError(code, field);
}

/** Runtime rules construct fresh typed values. A cast at a call site never
 * grants a tag, field or number range that was absent on the wire. */
export type Rule<T> = (value: unknown, path: string) => T;
export type Parsed<R extends Rule<unknown>> = ReturnType<R>;
export function record(value: unknown, path: string): asserts value is Record<string, unknown> {
  requireThat(value !== null && typeof value === "object" && !Array.isArray(value), "shape", path);
}

export function shape<F extends Record<string, Rule<unknown>>>(
  rules: F,
): Rule<{ [K in keyof F]: Parsed<F[K]> }> {
  const fields = Object.entries(rules);
  return (value, path) => {
    record(value, path);
    requireThat(Object.keys(value).length === fields.length, "shape", path);
    const result: Record<string, unknown> = {};
    for (const [key, read] of fields) {
      const name = `${path}.${key}`;
      requireThat(Object.hasOwn(value, key), "shape", name);
      result[key] = read(value[key], name);
    }
    // Each rule above just produced the corresponding field.
    return result as { [K in keyof F]: Parsed<F[K]> };
  };
}

export function list<T>(item: Rule<T>, min = 0, max = 65535): Rule<T[]> {
  return (value, path) => {
    requireThat(Array.isArray(value), "shape", path);
    requireThat(value.length >= min && value.length <= max, "range", path);
    return value.map((v, i) => item(v, `${path}[${i}]`));
  };
}

export function choice<const T extends string | number | boolean>(...tags: T[]): Rule<T> {
  const allowed = new Set<unknown>(tags);
  return (value, path) => {
    requireThat(allowed.has(value), "shape", path);
    return value as T;
  };
}

export function integer(min: number, max: number): Rule<number> {
  return (v, path) => {
    requireThat(
      typeof v === "number" && Number.isSafeInteger(v) && !Object.is(v, -0) && v >= min && v <= max,
      "range",
      path,
    );
    return v;
  };
}
/** A single evidence revision spans all six families and their manifest.
 * Family tags identify the source contracts, not a promise to accept a
 * rejected prefreeze record with missing proof. */
export const evidenceRevision = 2;
export const evidence = choice(evidenceRevision);
export const flag = choice(true, false);
export const u32 = integer(0, 0xffffffff);
export const id = integer(1, 0xffffffff);
export const shortId = integer(1, 0xffff);
export const text: Rule<string> = (v, path) => {
  requireThat(typeof v === "string", "shape", path);
  return v;
};
export const hash: Rule<string> = (v, path) => {
  const value = text(v, path);
  requireThat(/^[0-9a-f]{64}$/.test(value), "integrity", path);
  return value;
};

export const signed = integer(-2147483648, 2147483647);
export const seat = integer(1, 6);
export const mask = integer(0, 63);
export const fare = integer(0, 4);
export const family = choice("A", "B", "C");
export const point = tuple(signed, signed);
export const bounds = tuple(signed, signed, signed, signed);
export const label: Rule<string> = (v, path) => {
  const value = text(v, path);
  requireThat(value.trim().length > 0, "shape", path);
  return value;
};

export function nullable<T>(parse: Rule<T>): Rule<T | null> {
  return (v, path) => (v === null ? null : parse(v, path));
}
export function tuple<T extends Rule<unknown>[]>(
  ...fields: T
): Rule<{ [I in keyof T]: Parsed<T[I]> }> {
  return (v, path) => {
    requireThat(Array.isArray(v) && fields.length === v.length, "shape", path);
    return fields.map((read, i) => read(v[i], `${path}[${i}]`)) as { [I in keyof T]: Parsed<T[I]> };
  };
}
export function unique<T>(items: T[]) {
  return new Set(items).size === items.length;
}
export function same<T>(a: T[], b: T[]) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}
/** Select the schema only from an own tag in a finite variant table. */
export function tagged<T extends Record<string, Rule<unknown>>>(
  key: string,
  variants: T,
): Rule<Parsed<T[keyof T]>> {
  return (value, path) => {
    record(value, path);
    const tag = value[key];
    requireThat(
      Object.hasOwn(value, key) && typeof tag === "string" && Object.hasOwn(variants, tag),
      "shape",
      path,
    );
    return variants[tag](value, path) as Parsed<T[keyof T]>;
  };
}
