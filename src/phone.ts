import { COUNTRY_CODE_LENGTH, normalizePhoneNumber } from "./phone-validator.js";

const E164_REGEX = /^27\d{9}$/;
const DIGIT_ONLY_REGEX = /\D+/g;

export {
  COUNTRY_CODE_LENGTH,
  isValidSAMobileNumber,
  isValidSAPhoneNumber,
  normalizePhoneNumber,
} from "./phone-validator.js";

/** Render a stored/raw SA phone string as `0XX XXX XXXX`. */
export function formatSAPhoneDisplay(phone: string): string {
  const normalised = normalizePhoneNumber(phone);
  if (!E164_REGEX.test(normalised)) {
    return (phone ?? "").replace(DIGIT_ONLY_REGEX, "");
  }
  const national = `0${normalised.slice(COUNTRY_CODE_LENGTH)}`;
  return `${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
}
