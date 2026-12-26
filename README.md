# @epicscrum/sa-utils

Shared South African date, ZAR currency, SARS VAT201 calendar, E.164 phone, and Firestore
payload utilities for `@epicscrum/*` applications. Zero runtime locale dependence for date
and currency formatting — output is deterministic regardless of the host's ICU/locale data.

This README is written for both human contributors and AI coding agents. The API catalog
below is derived directly from `src/index.ts` and its re-exports; nothing here is exposed
without an entry in that file.

## Install

Pin the exact version — this package does not follow semver compatibility guarantees across
minor versions yet:

```sh
npm install --save-exact @epicscrum/sa-utils
```

## Requirements

- Node.js >= 20.0.0
- ESM (`import`) and CJS (`require`) are both supported via the package's `exports` map.

## API catalog

### Dates (`src/formatters.ts`, `src/timestamp.ts`)

- `formatShortDate(d: Date): string` — deterministic `DD MMM YYYY` formatter (e.g. `26 Dec 2026`). Returns `""` for an invalid `Date`.
- `formatDate(date: number | string | TimestampToDateLike | Date | StandardTimestamp | null | undefined): string` — formats numbers, ISO strings, `Date`, Firebase/Firestore `Timestamp`-like objects (anything with `.toDate()`), or `StandardTimestamp` as `DD MMM YYYY`. Returns `""` on invalid or missing input.
- `StandardTimestamp` — interface `{ seconds: number; nanoseconds: number }`.
- `TimestampToDateLike` — interface for any object exposing `toDate(): Date`.
- `isAnyTimestamp(val: unknown): boolean` — type guard for Firestore (`_seconds`/`_nanoseconds`) or internal (`seconds`/`nanoseconds`) timestamp shapes.
- `normalizeTimestamp(val: unknown): StandardTimestamp | null` — converts either timestamp shape into `StandardTimestamp`, or `null` if not a timestamp.

### Currency (`src/formatters.ts`)

- `formatZAR(value: number | null | undefined): string` — formats as `R 1 234.56` (space thousands separator, `.` decimal). Returns `R 0.00` for `null`/`undefined`.
- `formatCompactZAR(value: number | null | undefined, threshold = 100_000): string` — compact form above `threshold` (e.g. `R 850K`, `R 1.07M`); delegates to `formatZAR` below the threshold.
- `formatCurrency(value: number | null | undefined, currency = "ZAR"): string` — general currency formatter (`ZAR`, `EUR`, `USD`, or any ISO 4217 code); returns `"-"` for `null`/`undefined`.

### SARS VAT201 calendar (`src/vat.ts`, `src/sa-holidays.ts`)

- `isSaBusinessDay(d: Date): boolean` — `true` unless `d` is a weekend or a listed SA public holiday.
- `previousSaBusinessDay(d: Date): Date` — walks backward from `d` to the nearest business day (inclusive).
- `getVatFilingDeadline(periodEnd: Date, method?: "EFILING" | "MANUAL"): Date` — eFiling: last business day of the month after `periodEnd`; manual: last business day on/before the 25th of that month.
- `getVatReminderDates(filingDeadline: Date): Array<{ stage: VatReminderStage; date: Date }>` — reminder dates at T-10, T-5, T-2 days before `filingDeadline`.
- `getActiveVatReminderStage(today: Date, filingDeadline: Date): VatReminderStage | null` — which reminder stage (if any) is active for `today`.
- `getVatPeriodForDate(referenceDate: Date, startMonthStr = "01", frequency = 2): VatPeriodDefinition` — computes the VAT period (start/end/due/reminder/filing dates) containing `referenceDate` for a given fiscal cycle.
- `VatFilingMethod` — `"EFILING" | "MANUAL"`.
- `VatReminderStage` — `"T-10" | "T-5" | "T-2"`.
- `VatPeriodDefinition` — interface with `periodLabel`, `startDate`, `endDate`, `dueDate`, `reminderDate`, `filingDeadline`, `manualFilingDeadline`.
- `SA_PUBLIC_HOLIDAYS: readonly SaPublicHoliday[]` — SA public holidays, currently covering 2026–2027 only (`SaPublicHoliday = { date: "YYYY-MM-DD"; name: string }`).
- `isSaPublicHolidayKey(yyyyMmDd: string): boolean` — whether a `YYYY-MM-DD` key is a listed holiday.
- `isSaHolidayYearCovered(year: number): boolean` — whether `SA_PUBLIC_HOLIDAYS` has complete data for `year`. Years outside the covered range fall back to weekend-only business-day logic — ad-hoc proclaimed holidays (e.g. election days) are not included.

### Phone numbers (`src/phone.ts`, `src/phone-validator.ts`)

- `normalizePhoneNumber(phone: string): string` — coerces common SA surface forms (national `0`-prefixed, `+27`, `0027`, `tel:`/`whatsapp:`/`call:` prefixes, punctuation/spacing) into canonical E.164 `27XXXXXXXXX`. Returns `""` if it can't be coerced into a plausible SA number.
- `isValidSAMobileNumber(phone: string): boolean` — `true` for canonical SA mobile numbers only (`27[678]XXXXXXXX`).
- `isValidSAPhoneNumber(phone: string): boolean` — `true` for SA mobile or landline numbers (`27[1-8]XXXXXXXX`); rejects the `09` premium/non-geographic block.
- `formatSAPhoneDisplay(phone: string): string` — renders a stored/raw SA number as `0XX XXX XXXX`; falls back to digits-only if the input isn't a valid E.164 SA number.
- `COUNTRY_CODE_LENGTH: number` — `2` (length of the `27` country code).
- `isValidContactPhone(phone: string): boolean` — general contact-number rule: valid 10-digit local SA number (`0XXXXXXXXX`) or international E.164 number (`+` plus 9–15 digits). Not SA-specific.
- `CONTACT_PHONE_MESSAGE: string` — user-facing validation message paired with `isValidContactPhone`.

### Firestore payload utilities (`src/firestore.ts`)

- `stripUndefinedDeep<T>(value: T): T` — recursively removes `undefined` properties from plain objects/arrays so the Firestore Admin SDK never receives one. Class instances (`Date`, Firestore `Timestamp`, `FieldValue` sentinels) are returned as-is and not rebuilt.

## Usage

```ts
import {
  formatDate,
  formatZAR,
  getVatFilingDeadline,
  normalizePhoneNumber,
  stripUndefinedDeep,
} from "@epicscrum/sa-utils";

formatDate(new Date("2026-12-26"));      // "26 Dec 2026"
formatZAR(1234.5);                       // "R 1 234.50"
normalizePhoneNumber("083 123 4567");    // "27831234567"
getVatFilingDeadline(new Date("2026-02-28")); // last SA business day of March 2026
stripUndefinedDeep({ a: 1, b: undefined }); // { a: 1 }
```

## Verification

Run before relying on a local change or a fresh install:

```sh
npm run typecheck
npm test
npm run build
npm run smoke
```

`npm run prepublishOnly` runs all four in sequence and is what `npm publish` invokes
automatically.

## Further reading

For guidance on when to reach for a shared package like this one versus inlining logic in a
consuming app, see the
[EpicScrum package selection guide](https://github.com/epicscrum/EpicScrum/blob/main/docs/package-selection-guide.md).
