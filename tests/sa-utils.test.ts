import { describe, expect, it } from "vitest";
import {
  formatCompactZAR,
  formatDate,
  formatSAPhoneDisplay,
  formatZAR,
  getVatFilingDeadline,
  isSaBusinessDay,
  normalizePhoneNumber,
  normalizeTimestamp,
  stripUndefinedDeep,
} from "../src/index";

describe("@epicscrum/sa-utils", () => {
  it("formats dates deterministically as DD MMM YYYY", () => {
    expect(formatDate(new Date("2026-11-03T10:00:00Z"))).toBe("03 Nov 2026");
    expect(formatDate({ _seconds: 1793664000, _nanoseconds: 0 })).toBe("03 Nov 2026");
    expect(normalizeTimestamp({ seconds: 100, nanoseconds: 0 })).toEqual({
      seconds: 100,
      nanoseconds: 0,
    });
  });

  it("formats ZAR and compact ZAR cleanly", () => {
    expect(formatZAR(1234.56)).toMatch(/^R\s?1\s?234\.56$/);
    expect(formatCompactZAR(1_070_000)).toBe("R 1.07M");
    expect(formatCompactZAR(995_000)).toBe("R 1M");
    expect(formatCompactZAR(161_200, 10_000)).toBe("R 161.2K");
    expect(formatCompactZAR(161_200)).toBe("R 161K");
  });

  it("normalises and formats SA phone numbers", () => {
    expect(normalizePhoneNumber("+27 83 123 4567")).toBe("27831234567");
    expect(normalizePhoneNumber("+27 (0) 21 671 6122")).toBe("27216716122");
    expect(formatSAPhoneDisplay("27831234567")).toBe("083 123 4567");
  });

  it("skips SA public holidays for SARS VAT business days", () => {
    // 2026-12-16 is Day of Reconciliation
    expect(isSaBusinessDay(new Date(2026, 11, 16))).toBe(false);
    const deadline = getVatFilingDeadline(new Date(2026, 10, 30), "EFILING");
    expect(isSaBusinessDay(deadline)).toBe(true);
  });

  it("strips undefined deeply while preserving Date instances", () => {
    const d = new Date("2026-01-01T00:00:00Z");
    expect(stripUndefinedDeep({ a: 1, b: undefined, c: { d: undefined, e: d } })).toEqual({
      a: 1,
      c: { e: d },
    });
  });
});
