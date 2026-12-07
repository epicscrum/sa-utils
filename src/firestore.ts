/**
 * 🏛️ CodeSentry | Firestore Payload Sanitiser
 * FILEPATH: src/lib/utils/strip-undefined.utils.ts
 *
 * Removes `undefined` properties so the Firestore Admin SDK never sees one.
 * Only PLAIN objects and arrays are rebuilt. Class instances (`Date`,
 * Firestore `Timestamp`, and `FieldValue` sentinels such as
 * `FieldValue.serverTimestamp()`) are returned as-is: rebuilding one would
 * turn it into `{}` and the document would store an empty map instead of a
 * timestamp.
 */

function isPlainObject(value: object): boolean {
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (typeof value === "object" && isPlainObject(value as object)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = stripUndefinedDeep(v);
    }
    return out as unknown as T;
  }
  return value;
}
