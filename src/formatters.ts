import { isAnyTimestamp, normalizeTimestamp, type StandardTimestamp } from "./timestamp.js";

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export interface TimestampToDateLike {
  toDate(): Date;
}

function hasToDate(val: unknown): val is TimestampToDateLike {
  return Boolean(val && typeof val === "object" && typeof (val as TimestampToDateLike).toDate === "function");
}

/** Deterministic `DD MMM YYYY` formatter (never relies on runtime ICU locale data). */
export const formatShortDate = (d: Date): string => {
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  return `${day} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/** Formats numbers, ISO strings, Dates, Firebase Timestamps, or StandardTimestamps as `DD MMM YYYY`. */
export const formatDate = (
  date: number | string | TimestampToDateLike | Date | StandardTimestamp | null | undefined
): string => {
  if (date === null || typeof date === "undefined") return "";
  try {
    let dateObj: Date;
    if (isAnyTimestamp(date)) {
      const normalized = normalizeTimestamp(date);
      if (!normalized) return "";
      dateObj = new Date(normalized.seconds * 1000);
    } else if (hasToDate(date)) {
      dateObj = date.toDate();
    } else if (typeof date === "number" || typeof date === "string") {
      const parsed = new Date(date);
      if (isNaN(parsed.getTime())) return "";
      dateObj = parsed;
    } else if (date instanceof Date) {
      dateObj = date;
    } else {
      return "";
    }
    if (isNaN(dateObj.getTime())) return "";
    return formatShortDate(dateObj);
  } catch {
    return "";
  }
};

/** Formats ZAR currency as `R 1 234.56`. */
export const formatZAR = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return "R 0.00";
  try {
    const rawFormatted = new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency: "ZAR",
      minimumFractionDigits: 2,
    })
      .format(value)
      .replace("ZAR", "R")
      .trim();

    const lastCommaIndex = rawFormatted.lastIndexOf(",");
    if (lastCommaIndex !== -1) {
      return (
        rawFormatted.substring(0, lastCommaIndex) +
        "." +
        rawFormatted.substring(lastCommaIndex + 1)
      );
    }
    return rawFormatted;
  } catch {
    return `R ${Number(value).toFixed(2)}`;
  }
};

/** Compact mobile ZAR formatter (`R 1.07M` / `R 850K`) above `threshold`. */
export const formatCompactZAR = (
  value: number | null | undefined,
  threshold: number = 100_000
): string => {
  if (value === null || value === undefined) return formatZAR(value);
  const abs = Math.abs(value);
  if (abs < threshold) return formatZAR(value);
  try {
    const sign = value < 0 ? "-" : "";
    const oneDecimalK = threshold < 100_000;
    if (abs >= 995_000) {
      const roundedAbs = Math.round(abs / 10_000) * 10_000;
      const trimmed = (roundedAbs / 1_000_000).toFixed(2).replace(/\.?0+$/, "");
      return `${sign}R ${trimmed}M`;
    }
    if (abs < 100_000 || oneDecimalK) {
      const oneDecimal = (abs / 1_000).toFixed(1).replace(/\.0$/, "");
      return `${sign}R ${oneDecimal}K`;
    }
    return `${sign}R ${Math.round(abs / 1_000)}K`;
  } catch {
    return formatZAR(value);
  }
};

export const formatCurrency = (
  value: number | null | undefined,
  currency: string = "ZAR"
): string => {
  if (value === null || value === undefined) return "-";
  try {
    let locale = "en-ZA";
    if (currency === "EUR") locale = "en-IE";
    else if (currency === "USD") locale = "en-US";
    let formatted = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(value);
    if (currency === "ZAR") {
      formatted = formatted.replace("ZAR", "R").trim();
      const lastCommaIndex = formatted.lastIndexOf(",");
      if (lastCommaIndex !== -1) {
        formatted =
          formatted.substring(0, lastCommaIndex) +
          "." +
          formatted.substring(lastCommaIndex + 1);
      }
    }
    return formatted;
  } catch {
    return `${currency} ${Number(value).toFixed(2)}`;
  }
};
