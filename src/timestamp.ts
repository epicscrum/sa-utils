/**
 * Standardized Timestamp Interface
 */
export interface StandardTimestamp {
  seconds: number;
  nanoseconds: number;
}

/**
 * Universal Type Guard for Timestamps
 * Safely checks for both _seconds (Firebase) and seconds (Internal)
 * without triggering 'any' linting warnings.
 */
export function isAnyTimestamp(val: unknown): boolean {
  if (!val || typeof val !== "object") return false;

  // Cast to a record to allow safe property checking
  const obj = val as Record<string, unknown>;

  const hasSeconds =
    typeof obj.seconds === "number" || typeof obj._seconds === "number";
  const hasNanos =
    typeof obj.nanoseconds === "number" || typeof obj._nanoseconds === "number";

  return hasSeconds && hasNanos;
}

/**
 * Helper to "Clean" a timestamp into our internal standard.
 */
export function normalizeTimestamp(val: unknown): StandardTimestamp | null {
  if (!isAnyTimestamp(val)) return null;

  // Change 'any' to 'unknown'
  const obj = val as Record<string, unknown>;

  return {
    seconds: (obj.seconds ?? obj._seconds) as number,
    nanoseconds: (obj.nanoseconds ?? obj._nanoseconds) as number,
  };
}
