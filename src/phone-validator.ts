/**
 * 🏛️ CodeSentry | Global South African Phone Validation Service
 * =========================================================================
 * REVISION: v2.0.0 (EPIC-ONBOARD-002 Subtask A — split from phone.utils.ts)
 * FILEPATH: src/lib/validators/phone-validator.ts
 * PILLAR:    Pillar 05 — Global Utility Formatters
 * -------------------------------------------------------------------------
 *
 * Canonical phone-validation surface for the entire Invoice Manager codebase.
 * Sibling to [`phone-formatter.ts`](src/lib/formatters/phone-formatter.ts:1),
 * which owns display rendering and imports `normalizePhoneNumber` from here.
 *
 *   1. `normalizePhoneNumber` strips any free-text noise and coerces every
 *      accepted SA surface form into the 11-digit E.164 string
 *      `27XXXXXXXXX` used as the storage boundary for user and business
 *      documents.
 *   2. `isValidSAMobileNumber` validates the E.164 string against the
 *      mobile-only prefix set (`27[678]\d{8}`) — the canonical SA mobile
 *      footprint that backs WhatsApp (06/07/08xx national numbers).
 *   3. `isValidSAPhoneNumber` validates the E.164 string against the
 *      general SA footprint (mobile + landline: `27[1-8]\d{8}`). Rejects
 *      the non-geographic / premium `09` block.
 */

// ─── INTERNAL CONSTANTS ──────────────────────────────────────────────────

/** Mobile-only prefix set: `27[678]XXXXXXX` (06/07/08 national). */
const MOBILE_REGEX = /^27[678]\d{8}$/;

/**
 * General SA footprint (mobile + landline): `27[1-8]XXXXXXX`.
 * Rejects the `09` non-geographic / premium block.
 */
const GENERAL_REGEX = /^27[1-8]\d{8}$/;

/**
 * Numeric-only regex. Anything that survives as a digit is a phone
 * digit; every other character is dropped as noise.
 */
const DIGIT_ONLY_REGEX = /\D+/g;

/** Country code length in digits (matches `27`). */
export const COUNTRY_CODE_LENGTH = 2;

// ─── PUBLIC HELPERS ──────────────────────────────────────────────────────

/**
 * Coerce any accepted SA phone surface form into the canonical
 * 11-digit E.164 string (`27XXXXXXXXX`).
 *
 * Accepted inputs (and their canonical output) — deliberately tolerant
 * of spaces and formatting punctuation so client-side checks never
 * reject a number just because the user typed it with spacing:
 *
 *   • `083 123 4567`         → `27831234567`
 *   • `0831234567`           → `27831234567`
 *   • `+27 83 123 4567`      → `27831234567`
 *   • `+27831234567`         → `27831234567`
 *   • `0027 83 123 4567`     → `27831234567`
 *   • `tel: 083 123 4567`    → `27831234567`
 *   • `021 671 6122`         → `27216716122`
 *   • `+27 (0) 21 671 6122`  → `27216716122`
 *   • `whatsapp:+27821234567`→ `27821234567`
 *
 * Returns the empty string when the input cannot be coerced into a
 * plausible SA number. The caller decides whether the empty string
 * is acceptable (form refine: reject) or fatal (server action: surface
 * a friendly error message).
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone || typeof phone !== "string") {
    return "";
  }

  // 1. Strip the leading `00` international escape (ITU E.123) and
  //    any of the URL-style prefix tokens.
  let cleaned = phone.trim();
  cleaned = cleaned.replace(/^00/, "");
  cleaned = cleaned.replace(/^(tel:|whatsapp:|call:)/i, "");

  // 2. Drop a leading `+` (we'll re-prepend `27` if missing below).
  cleaned = cleaned.replace(/^\+/, "");

  // 3. Drop every non-digit character — spaces, dashes, brackets,
  //    dots, slashes, and the legacy `(0)` trunk prefix.
  let digits = cleaned.replace(DIGIT_ONLY_REGEX, "");

  if (digits.length === 0) {
    return "";
  }

  // 4. Coerce the national `0` trunk prefix to the `27` country code,
  //    or strip a redundant legacy `(0)` trunk digit after `27`.
  //    `0821234567` → `27821234567`, `270216716122` → `27216716122`.
  if (digits.startsWith("0")) {
    digits = `27${digits.slice(1)}`;
  } else if (
    digits.startsWith("270") &&
    digits.length === COUNTRY_CODE_LENGTH + 10
  ) {
    digits = `27${digits.slice(3)}`;
  } else if (!digits.startsWith("27")) {
    // 5. Bare 9-digit national form (no trunk prefix and no country
    //    code) — assume SA and prepend `27`.
    //    `821234567` → `27821234567`.
    digits = `27${digits}`;
  }

  // 6. Final length gate — E.164 strings are exactly 12 characters
  //    (country code `27` + 9 subscriber digits). Anything longer is
  //    a malformed surface we cannot safely coerce.
  if (digits.length !== COUNTRY_CODE_LENGTH + 9) {
    return "";
  }

  return digits;
}

/**
 * Validate the phone string as a canonical E.164 SA **mobile** number.
 *
 * Strictly accepts the `27[678]XXXXXXX` prefix set:
 *
 *   • `27821234567` (national `082 123 4567`)
 *   • `27831234567` (national `083 123 4567`)
 *   • `27841234567` (national `084 123 4567`)
 *
 * Rejects every landline (`011`, `012`, `013`, `014`, `015`, `016`,
 * `017`, `018`) and the non-geographic / premium `09` block.
 *
 * Intended call-site: the WhatsApp field schema (`useRegisterForm`,
 * `SafePhone` mobile-only variant, and any future WhatsApp-bound
 * contact surface).
 */
export function isValidSAMobileNumber(phone: string): boolean {
  const normalised = normalizePhoneNumber(phone);
  if (!normalised) return false;
  return MOBILE_REGEX.test(normalised);
}

/**
 * Validate the phone string as a canonical E.164 SA **general** number
 * (mobile + landline).
 *
 * Accepts the broader `27[1-8]XXXXXXX` prefix set:
 *
 *   • Mobile (`27[678]…`)  →  valid
 *   • Landline (`27[1-5]…`) →  valid (`01X` national code)
 *   • Premium / non-geographic (`27[09]…`) →  rejected
 *
 * Intended call-site: the general contact-number schema
 * (`business_phone`, `client_phone`).
 */
export function isValidSAPhoneNumber(phone: string): boolean {
  const normalised = normalizePhoneNumber(phone);
  if (!normalised) return false;
  return GENERAL_REGEX.test(normalised);
}

// ─── CONTACT-NUMBER RULE (EPIC-VARIOUS-010 Task 6.3) ─────────────────────

/** 10-digit local number: `0` + 9 digits (e.g. `082 123 4567`). */
const LOCAL_10_DIGIT_REGEX = /^0[1-9]\d{8}$/;
/** E.164 international: `+` then 9–15 digits, no leading zero. */
const E164_REGEX = /^\+[1-9]\d{8,14}$/;
/** Stored SA form without the plus (`27831234567`). */
const SA_STORED_REGEX = /^27[1-9]\d{8}$/;

export const CONTACT_PHONE_MESSAGE =
  "Enter a 10-digit number (e.g. 082 123 4567) or an international number starting with + (e.g. +44 20 7946 0958)";

/**
 * Contact-number rule used by client / supplier forms: a 10-digit local
 * number OR a valid E.164 international number (9–15 digits). Spacing and
 * `- ( ) .` punctuation are tolerated; `00` is read as `+`. A short number
 * (e.g. 5 digits) is never valid.
 */
export function isValidContactPhone(phone: string): boolean {
  const compact = phone.trim().replace(/[\s\-().]/g, "");
  if (!compact) return false;
  const international = compact.startsWith("00")
    ? `+${compact.slice(2)}`
    : compact;
  return (
    LOCAL_10_DIGIT_REGEX.test(compact) ||
    E164_REGEX.test(international) ||
    SA_STORED_REGEX.test(compact)
  );
}
