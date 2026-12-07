/**
 * South African public holidays, used for SARS filing-deadline arithmetic.
 *
 * Dates are `YYYY-MM-DD` local calendar days. Where a holiday falls on a Sunday the
 * following Monday is also a public holiday (Public Holidays Act 36 of 1994); that Monday
 * is listed explicitly. A holiday on a Saturday has no substitute day.
 *
 * ⚠️ Covers 2026 and 2027 only, and is NOT yet reviewed by a tax practitioner. Years
 * outside the table fall back to weekend-only logic (see `isSaHolidayYearCovered`).
 * Ad-hoc holidays proclaimed by the President (e.g. election days) must be added by hand.
 */
export interface SaPublicHoliday {
  date: string;
  name: string;
}

export const SA_PUBLIC_HOLIDAYS: readonly SaPublicHoliday[] = [
  // 2026 (Easter Sunday 5 April)
  { date: "2026-01-01", name: "New Year's Day" },
  { date: "2026-04-03", name: "Good Friday" },
  { date: "2026-04-06", name: "Family Day" },
  { date: "2026-04-27", name: "Freedom Day" },
  { date: "2026-05-01", name: "Workers' Day" },
  { date: "2026-06-16", name: "Youth Day" },
  { date: "2026-08-10", name: "Public holiday (Women's Day falls on Sunday 9 August)" },
  { date: "2026-09-24", name: "Heritage Day" },
  { date: "2026-12-16", name: "Day of Reconciliation" },
  { date: "2026-12-25", name: "Christmas Day" },
  // 2027 (Easter Sunday 28 March)
  { date: "2027-01-01", name: "New Year's Day" },
  { date: "2027-03-22", name: "Public holiday (Human Rights Day falls on Sunday 21 March)" },
  { date: "2027-03-26", name: "Good Friday" },
  { date: "2027-03-29", name: "Family Day" },
  { date: "2027-04-27", name: "Freedom Day" },
  { date: "2027-06-16", name: "Youth Day" },
  { date: "2027-08-09", name: "National Women's Day" },
  { date: "2027-09-24", name: "Heritage Day" },
  { date: "2027-12-16", name: "Day of Reconciliation" },
  { date: "2027-12-25", name: "Christmas Day" },
  { date: "2027-12-27", name: "Public holiday (Boxing Day falls on Sunday 26 December)" },
];

/** Years for which `SA_PUBLIC_HOLIDAYS` is complete. */
const SA_HOLIDAY_YEARS_COVERED: readonly number[] = [2026, 2027];

const HOLIDAY_DATE_SET: ReadonlySet<string> = new Set(
  SA_PUBLIC_HOLIDAYS.map((h) => h.date)
);

export const isSaPublicHolidayKey = (yyyyMmDd: string): boolean =>
  HOLIDAY_DATE_SET.has(yyyyMmDd);

export const isSaHolidayYearCovered = (year: number): boolean =>
  SA_HOLIDAY_YEARS_COVERED.includes(year);
