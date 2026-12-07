import {
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isWeekend,
  startOfDay,
  subDays,
} from "date-fns";
import { isSaPublicHolidayKey } from "./sa-holidays.js";

export interface VatPeriodDefinition {
  periodLabel: string;
  startDate: Date;
  endDate: Date;
  dueDate: Date;
  reminderDate: Date;
  filingDeadline: Date;
  manualFilingDeadline: Date;
}

export type VatFilingMethod = "EFILING" | "MANUAL";
export type VatReminderStage = "T-10" | "T-5" | "T-2";

const VAT_REMINDER_THRESHOLDS: ReadonlyArray<{ stage: VatReminderStage; daysBefore: number }> = [
  { stage: "T-10", daysBefore: 10 },
  { stage: "T-5", daysBefore: 5 },
  { stage: "T-2", daysBefore: 2 },
];

const dayKey = (d: Date): string => format(d, "yyyy-MM-dd");

export const isSaBusinessDay = (d: Date): boolean =>
  !isWeekend(d) && !isSaPublicHolidayKey(dayKey(d));

export const previousSaBusinessDay = (d: Date): Date => {
  let cursor = startOfDay(d);
  while (!isSaBusinessDay(cursor)) cursor = subDays(cursor, 1);
  return cursor;
};

export const getVatFilingDeadline = (
  periodEnd: Date,
  method: VatFilingMethod = "EFILING"
): Date => {
  const nextMonth = addMonths(periodEnd, 1);
  const target =
    method === "EFILING"
      ? endOfMonth(nextMonth)
      : new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 25);
  return previousSaBusinessDay(target);
};

export const getVatReminderDates = (
  filingDeadline: Date
): Array<{ stage: VatReminderStage; date: Date }> =>
  VAT_REMINDER_THRESHOLDS.map(({ stage, daysBefore }) => ({
    stage,
    date: subDays(startOfDay(filingDeadline), daysBefore),
  }));

export const getActiveVatReminderStage = (
  today: Date,
  filingDeadline: Date
): VatReminderStage | null => {
  const daysLeft = differenceInCalendarDays(filingDeadline, today);
  if (daysLeft < 0) return null;
  for (let i = VAT_REMINDER_THRESHOLDS.length - 1; i >= 0; i--) {
    if (daysLeft <= VAT_REMINDER_THRESHOLDS[i].daysBefore) return VAT_REMINDER_THRESHOLDS[i].stage;
  }
  return null;
};

export const getVatPeriodForDate = (
  referenceDate: Date,
  startMonthStr: string = "01",
  frequency: number = 2
): VatPeriodDefinition => {
  const startMonthIndex = parseInt(startMonthStr, 10) - 1;
  const refMonth = referenceDate.getMonth();
  const refYear = referenceDate.getFullYear();
  const monthsSinceStart = (refMonth - startMonthIndex + 12) % 12;
  const monthsIntoCycle = monthsSinceStart % frequency;
  const fiscalStartMonth = (refMonth - monthsIntoCycle + 12) % 12;
  const periodStartYear = fiscalStartMonth > refMonth ? refYear - 1 : refYear;
  const periodStartDate = new Date(periodStartYear, fiscalStartMonth, 1);
  const periodEndDate = endOfMonth(addMonths(periodStartDate, frequency - 1));

  let targetDate = subDays(periodEndDate, 5);
  while (isWeekend(targetDate)) targetDate = subDays(targetDate, 1);

  return {
    periodLabel: `${format(periodStartDate, "MMM")} - ${format(periodEndDate, "MMM yyyy")}`,
    startDate: periodStartDate,
    endDate: periodEndDate,
    dueDate: targetDate,
    reminderDate: targetDate,
    filingDeadline: getVatFilingDeadline(periodEndDate, "EFILING"),
    manualFilingDeadline: getVatFilingDeadline(periodEndDate, "MANUAL"),
  };
};
