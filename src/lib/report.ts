import { DISCREPANCY_THRESHOLD, RECEIPT_DATE_TOLERANCE_DAYS } from "@/config/app";
import type {
  CellFlag,
  CustomLine,
  DocType,
  ExtractedItem,
  ExtractionRecord,
  FileStatus,
  ReportDetails,
  ReportLength,
  ReportSection,
} from "@/lib/types";

export interface ReportLine {
  key: string;
  label: string;
  section: ReportSection;
  group: string;
}

export interface ReportGroup {
  id: string;
  label: string;
  section: ReportSection;
}

/** Display groups, in report order. Every line belongs to exactly one group. */
export const REPORT_GROUPS: ReportGroup[] = [
  { id: "work", label: "הכנסה מעבודה", section: "income" },
  { id: "benefits", label: "קצבאות ומענקים", section: "income" },
  { id: "otherIncome", label: "הכנסות אחרות", section: "income" },
  { id: "housing", label: "דיור", section: "expense" },
  { id: "comms", label: "תקשורת", section: "expense" },
  { id: "food", label: "כלכלה והלבשה", section: "expense" },
  { id: "transport", label: "תחבורה ורכב", section: "expense" },
  { id: "family", label: "חינוך וילדים", section: "expense" },
  { id: "health", label: "בריאות", section: "expense" },
  { id: "trustee", label: "ממונה", section: "expense" },
  { id: "otherExpense", label: "אחר", section: "expense" },
];

export const INCOME_LINES: ReportLine[] = [
  { key: "income_salary_self", label: "משכורת (נטו): היחיד", section: "income", group: "work" },
  {
    key: "income_salary_spouse",
    label: "משכורת (נטו) בת/בן הזוג",
    section: "income",
    group: "work",
  },
  {
    key: "income_reserve_duty",
    label: "הכנסות נוספות: מילואים (כולל חד פעמי)",
    section: "income",
    group: "work",
  },
  { key: "income_pension", label: "פנסיה", section: "income", group: "benefits" },
  {
    key: "income_national_insurance",
    label: "קצבאות מהמוסד לביטוח לאומי (כולל נכות)",
    section: "income",
    group: "benefits",
  },
  { key: "income_child_allowance", label: "קצבת ילדים", section: "income", group: "benefits" },
  { key: "income_evacuee_grant", label: "הכנסות אחרות", section: "income", group: "otherIncome" },
  {
    key: "income_one_time_grants",
    label: "מענקים (מילואים ומפונים) חד פעמי",
    section: "income",
    group: "otherIncome",
  },
  { key: "income_rent", label: "הכנסה משכר דירה", section: "income", group: "otherIncome" },
];

export const EXPENSE_LINES: ReportLine[] = [
  { key: "exp_rent", label: "שכר דירה", section: "expense", group: "housing" },
  { key: "exp_mortgage", label: "משכנתא", section: "expense", group: "housing" },
  {
    key: "exp_municipal_water",
    label: "מיסי עירייה (ארנונה) ומים",
    section: "expense",
    group: "housing",
  },
  { key: "exp_house_committee", label: "ועד בית", section: "expense", group: "housing" },
  {
    key: "exp_electricity",
    label: "חשמל (כולל הטענת רכב)",
    section: "expense",
    group: "housing",
  },
  { key: "exp_gas", label: "גז", section: "expense", group: "housing" },
  {
    key: "exp_telecom",
    label: "טלפון, נייד, אינטרנט וכבלים",
    section: "expense",
    group: "comms",
  },
  { key: "exp_food", label: "כלכלה: מזון, בית ושונות", section: "expense", group: "food" },
  { key: "exp_clothing", label: "הלבשה", section: "expense", group: "food" },
  { key: "exp_car_maintenance", label: "אחזקת רכב", section: "expense", group: "transport" },
  { key: "exp_travel_fuel", label: "נסיעות, דלק", section: "expense", group: "transport" },
  {
    key: "exp_work_transport",
    label: "נסיעה לעבודה (לא משולמת ע״י המעביד), תחבורה ציבורית",
    section: "expense",
    group: "transport",
  },
  {
    key: "exp_education_culture",
    label: "חינוך ותרבות",
    section: "expense",
    group: "family",
  },
  {
    key: "exp_childcare_under_3",
    label: "טיפול יום בילדים עד גיל 3 (כששני בני הזוג עובדים)",
    section: "expense",
    group: "family",
  },
  { key: "exp_medical", label: "רפואי", section: "expense", group: "health" },
  {
    key: "exp_exceptional_medical",
    label: "הוצאות רפואיות חריגות",
    section: "expense",
    group: "health",
  },
  { key: "exp_trustee_payment", label: "תשלום לממונה", section: "expense", group: "trustee" },
  {
    key: "exp_other_exceptional",
    label: "הוצאות נוספות חריגות / חד פעמיות",
    section: "expense",
    group: "otherExpense",
  },
  {
    key: "exp_misc",
    label: "שונות (מסמכים לא מקוטלגים)",
    section: "expense",
    group: "otherExpense",
  },
];

/** כלכלה: every food, household and miscellaneous expense lands on this line. */
export const FOOD_LINE_KEY = "exp_food";
/** Amounts from files that could not be read or categorized. */
export const MISC_LINE_KEY = "exp_misc";

export const ALL_LINES = [...INCOME_LINES, ...EXPENSE_LINES];

export function getPeriodMonths(startMonth: string, length: number): string[] {
  const match = /^(\d{4})-(\d{2})$/.exec(startMonth);
  if (!match) return [];
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return [];
  return Array.from({ length }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 + index, 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}

const HEBREW_MONTHS = [
  "ינואר",
  "פברואר",
  "מרץ",
  "אפריל",
  "מאי",
  "יוני",
  "יולי",
  "אוגוסט",
  "ספטמבר",
  "אוקטובר",
  "נובמבר",
  "דצמבר",
];

/** Months covered by the uploaded documents: 12 in year-split mode, otherwise the report length. */
export function getTotalMonths(details: Pick<ReportDetails, "periodMonths" | "splitYear">): number {
  return details.splitYear ? 12 : details.periodMonths;
}

export function getAllMonths(
  details: Pick<ReportDetails, "periodMonths" | "splitYear" | "startMonth">,
): string[] {
  return getPeriodMonths(details.startMonth, getTotalMonths(details));
}

/** The reports to produce: one, or six consecutive 2-month reports in year-split mode. */
export function getReportPeriods(
  details: Pick<ReportDetails, "periodMonths" | "splitYear" | "startMonth">,
): string[][] {
  const all = getAllMonths(details);
  const size = details.periodMonths;
  return Array.from({ length: Math.ceil(all.length / size) }, (_, index) =>
    all.slice(index * size, index * size + size),
  );
}

export function getHebrewMonth(monthKey: string): string {
  const month = Number(monthKey.split("-")[1] ?? 1);
  return HEBREW_MONTHS[month - 1] ?? "";
}

export function getReportPeriodLabel(months: string[]): string {
  const first = months[0];
  const last = months.at(-1);
  if (!first || !last) return "";
  const firstYear = first.split("-")[0] ?? "";
  const lastYear = last.split("-")[0] ?? "";
  const years = firstYear === lastYear ? firstYear : `${firstYear}/${lastYear}`;
  return `${getHebrewMonth(first)}–${getHebrewMonth(last)} ${years}`;
}

export function normalizeAmount(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

export function createEmptyCells(
  months: string[],
  customLines: CustomLine[] = [],
): Record<string, Record<string, number>> {
  const lines = [...ALL_LINES, ...customLines.map((line) => ({ key: line.id }))];
  return Object.fromEntries(
    lines.map((line) => [line.key, Object.fromEntries(months.map((month) => [month, 0]))]),
  );
}

export function getRowTotal(
  cells: Record<string, Record<string, number>>,
  lineKey: string,
  months: string[],
): number {
  const row = cells[lineKey] ?? {};
  return normalizeAmount(months.reduce((sum, month) => sum + normalizeAmount(row[month]), 0));
}

export function getSectionTotal(
  cells: Record<string, Record<string, number>>,
  lines: ReportLine[],
  customLines: CustomLine[],
  section: ReportSection,
  months: string[],
): number {
  const keys = [
    ...lines.filter((line) => line.section === section).map((line) => line.key),
    ...customLines.filter((line) => line.section === section).map((line) => line.id),
  ];
  return normalizeAmount(
    [...new Set(keys)].reduce((sum, key) => sum + getRowTotal(cells, key, months), 0),
  );
}

export function getMonthlyBalance(
  cells: Record<string, Record<string, number>>,
  customLines: CustomLine[],
  month: string,
): number {
  const totalFor = (lines: ReportLine[], section: ReportSection) => {
    const keys = [
      ...lines.map((line) => line.key),
      ...customLines.filter((line) => line.section === section).map((line) => line.id),
    ];
    return [...new Set(keys)].reduce((sum, key) => sum + normalizeAmount(cells[key]?.[month]), 0);
  };
  return normalizeAmount(totalFor(INCOME_LINES, "income") - totalFor(EXPENSE_LINES, "expense"));
}

export function isValidIsraeliId(value: string): boolean {
  if (!/^\d{9}$/.test(value)) return false;
  const sum = value.split("").reduce((total, digit, index) => {
    const doubled = Number(digit) * (index % 2 === 0 ? 1 : 2);
    return total + (doubled > 9 ? doubled - 9 : doubled);
  }, 0);
  return sum % 10 === 0;
}

export function isValidTrusteeFileNumber(value: string): boolean {
  return /^\d{6,7}$/.test(value);
}

/** Step 1 only asks for what cannot be read from documents. */
export function validateDetails(
  details: ReportDetails,
): Partial<Record<keyof ReportDetails, string>> {
  const errors: Partial<Record<keyof ReportDetails, string>> = {};
  if (!isValidTrusteeFileNumber(details.trusteeFileNumber))
    errors.trusteeFileNumber = "מספר תיק ממונה חייב להכיל 6 או 7 ספרות";
  if (getAllMonths(details).length !== getTotalMonths(details))
    errors.startMonth = "יש לבחור חודש ושנה";
  if (details.householdSize < 1) errors.householdSize = "מספר הנפשות חייב להיות לפחות 1";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(details.reminderEmail.trim()))
    errors.reminderEmail = 'יש להזין כתובת דוא"ל תקינה';
  if (!details.acknowledged) errors.acknowledged = "יש לקרוא ולאשר את ההצהרה כדי להמשיך";
  return errors;
}

/** Personal details are read from the documents where possible and confirmed on the review screen. */
export function validatePersonalDetails(
  details: ReportDetails,
): Partial<Record<keyof ReportDetails, string>> {
  const errors: Partial<Record<keyof ReportDetails, string>> = {};
  if (!details.fullName.trim()) errors.fullName = "יש להזין שם מלא";
  if (!isValidIsraeliId(details.idNumber))
    errors.idNumber = "יש להזין מספר תעודת זהות תקין בן 9 ספרות";
  if (!details.address.trim()) errors.address = "יש להזין כתובת עדכנית";
  if (!/^0\d{8,9}$/.test(details.phone.replace(/[-\s]/g, "")))
    errors.phone = "יש להזין מספר טלפון ישראלי תקין";
  return errors;
}

export function canContinueFromReview(reviewConfirmed: boolean): boolean {
  return reviewConfirmed;
}

export function canDownload(reviewConfirmed: boolean, downloadConfirmed: boolean): boolean {
  return reviewConfirmed && downloadConfirmed;
}

export function shouldIncludeSupportingDocument(
  docType: DocType | undefined,
  periodMonths: ReportLength,
  status: FileStatus,
): boolean {
  if (status === "problem" || docType === "unreadable") return false;
  return periodMonths === 2 || docType === "bank_statement" || docType === "payslip";
}

export interface ReportRow {
  key: string;
  label: string;
  custom: boolean;
}

export interface ReportRowGroup {
  id: string;
  label: string;
  rows: ReportRow[];
}

/** Lines of one section, grouped for display. Custom lines join the last group of the section. */
export function getGroupedRows(
  section: ReportSection,
  customLines: CustomLine[],
  householdSize?: number,
): ReportRowGroup[] {
  const lines = section === "income" ? INCOME_LINES : EXPENSE_LINES;
  const groups = REPORT_GROUPS.filter((group) => group.section === section).map((group) => ({
    id: group.id,
    label: group.label,
    rows: lines
      .filter((line) => line.group === group.id)
      .map((line) => ({
        key: line.key,
        label:
          line.key === "exp_food" && householdSize
            ? `${line.label}, למספר נפשות ${householdSize}`
            : customLines.find((item) => item.id === line.key)?.label || line.label,
        custom: customLines.some((item) => item.id === line.key),
      })),
  }));
  const last = groups[groups.length - 1];
  customLines
    .filter((line) => line.section === section && !lines.some((row) => row.key === line.id))
    .forEach((line) => last?.rows.push({ key: line.id, label: line.label, custom: true }));
  return groups;
}

export function getMonthSectionTotal(
  cells: Record<string, Record<string, number>>,
  customLines: CustomLine[],
  section: ReportSection,
  month: string,
): number {
  const keys = [
    ...(section === "income" ? INCOME_LINES : EXPENSE_LINES).map((line) => line.key),
    ...customLines.filter((line) => line.section === section).map((line) => line.id),
  ];
  return normalizeAmount(
    [...new Set(keys)].reduce((sum, key) => sum + normalizeAmount(cells[key]?.[month]), 0),
  );
}

export interface Discrepancy {
  month: string;
  balance: number;
}

/** Months where income and expenses differ by more than the threshold, in either direction. */
export function getDiscrepancies(
  cells: Record<string, Record<string, number>>,
  customLines: CustomLine[],
  months: string[],
): Discrepancy[] {
  return months
    .map((month) => ({ month, balance: getMonthlyBalance(cells, customLines, month) }))
    .filter((item) => Math.abs(item.balance) > DISCREPANCY_THRESHOLD);
}

const LINE_KEYS = new Set(ALL_LINES.map((line) => line.key));
const UNCATEGORIZED_DOC_TYPES: ReadonlySet<string> = new Set(["other", "unreadable"]);
const STATEMENT_DOC_TYPES: ReadonlySet<string> = new Set(["bank_statement", "credit_card"]);

/**
 * Where an extracted amount belongs. Expenses without a known line go to כלכלה, except amounts
 * from files that could not be categorized at all, which go to the miscellaneous line.
 */
export function resolveLineKey(
  item: Pick<ExtractedItem, "lineKey" | "direction">,
  docType: string | undefined,
): string {
  if (LINE_KEYS.has(item.lineKey) && item.lineKey !== MISC_LINE_KEY) return item.lineKey;
  if (item.direction !== "expense") return item.lineKey;
  return docType && UNCATEGORIZED_DOC_TYPES.has(docType) ? MISC_LINE_KEY : FOOD_LINE_KEY;
}

/** Accepts YYYY-MM-DD (optionally with a time) and DD/MM/YYYY or DD.MM.YYYY. */
export function parseItemDate(value: string): Date | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  const local = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(value.trim());
  const parts = iso
    ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
    : local
      ? [Number(local[3]), Number(local[2]), Number(local[1])]
      : null;
  if (!parts) return null;
  const [year = 0, month = 0, day = 0] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

/** True when the date is inside the report months, or no more than `toleranceDays` outside them. */
export function isDateWithinPeriod(
  value: string,
  months: string[],
  toleranceDays: number = RECEIPT_DATE_TOLERANCE_DAYS,
): boolean {
  const date = parseItemDate(value);
  const first = months[0];
  const last = months.at(-1);
  if (!date || !first || !last) return true;
  const [startYear = 0, startMonth = 1] = first.split("-").map(Number);
  const [endYear = 0, endMonth = 1] = last.split("-").map(Number);
  const day = 24 * 60 * 60 * 1000;
  const start = Date.UTC(startYear, startMonth - 1, 1) - toleranceDays * day;
  const end = Date.UTC(endYear, endMonth, 0) + toleranceDays * day;
  return date.getTime() >= start && date.getTime() <= end;
}

export interface OutOfPeriodItem {
  fileId: string;
  date: string;
  description: string;
  amount: number;
}

/**
 * Receipts must be dated within the tolerance of the report period; anything further out is left
 * out of the report and listed for the user. Statements are not checked, since they normally
 * overlap the neighbouring months.
 */
export function filterReceiptsByDate(
  records: ExtractionRecord[],
  months: string[],
): { records: ExtractionRecord[]; outOfPeriod: OutOfPeriodItem[] } {
  const outOfPeriod: OutOfPeriodItem[] = [];
  const kept = records.map((record) => {
    if (record.docType !== "receipt") return record;
    const items = record.items.filter((item) => {
      if (isDateWithinPeriod(item.date, months)) return true;
      outOfPeriod.push({
        fileId: record.fileId,
        date: item.date,
        description: item.description,
        amount: item.amount,
      });
      return false;
    });
    return { ...record, items };
  });
  return { records: kept, outOfPeriod };
}

/** Applies resolveLineKey to every item. */
export function categorizeRecords(records: ExtractionRecord[]): ExtractionRecord[] {
  return records.map((record) => ({
    ...record,
    items: record.items.map((item) => ({
      ...item,
      lineKey: resolveLineKey(item, record.docType),
    })),
  }));
}

function itemMonth(item: Pick<ExtractedItem, "date">): string {
  const date = parseItemDate(item.date);
  return date ? `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}` : "";
}

/** Monthly totals of one line, counted in the browser from the categorized items. */
export function sumLineByMonth(
  records: ExtractionRecord[],
  lineKey: string,
  months: string[],
  onlyStatements = false,
): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(months.map((month) => [month, 0]));
  records.forEach((record) =>
    record.items.forEach((item) => {
      const source = item.docType ?? record.docType;
      if (item.lineKey !== lineKey || item.isCardSettlement) return;
      if (onlyStatements && !STATEMENT_DOC_TYPES.has(source)) return;
      const month = itemMonth(item);
      if (month in totals) totals[month] = normalizeAmount((totals[month] ?? 0) + item.amount);
    }),
  );
  return totals;
}

/** Lines where a month without receipts is filled from the bank and card statements. */
export const STATEMENT_FILL_LINES = [
  "exp_food",
  "exp_electricity",
  "exp_gas",
  "exp_municipal_water",
  "exp_telecom",
  "exp_travel_fuel",
  "exp_work_transport",
];

export const ESTIMATE_DIRECT_REASON =
  "אומדן: הסכום נלקח ישירות מתדפיסי הבנק או האשראי, כי לא נמצאו קבלות לחודש זה.";
export const ESTIMATE_AVERAGE_REASON =
  "אומדן: ממוצע החודשים האחרים בתקופה, כי לא נמצאו קבלות או חיובים לחודש זה.";

/**
 * Fills months that came out empty. A month with statement charges takes their sum; for כלכלה,
 * which recurs every month, a month with nothing at all takes the average of the other months.
 * Every filled cell is flagged as an estimate so it is checked before filing.
 */
export function fillFromStatements(
  cells: Record<string, Record<string, number>>,
  records: ExtractionRecord[],
  months: string[],
): { cells: Record<string, Record<string, number>>; estimates: CellFlag[] } {
  const next = { ...cells };
  const estimates: CellFlag[] = [];
  STATEMENT_FILL_LINES.forEach((lineKey) => {
    const row = { ...next[lineKey] };
    const fromStatements = sumLineByMonth(records, lineKey, months, true);
    const known = months.map((month) => normalizeAmount(row[month])).filter((value) => value > 0);
    months.forEach((month) => {
      if (normalizeAmount(row[month]) > 0) return;
      const direct = fromStatements[month] ?? 0;
      if (direct > 0) {
        row[month] = direct;
        estimates.push({
          lineKey,
          month,
          reason: ESTIMATE_DIRECT_REASON,
          confidence: 0.5,
          kind: "estimate",
        });
      } else if (lineKey === FOOD_LINE_KEY && known.length > 0) {
        row[month] = normalizeAmount(known.reduce((sum, value) => sum + value, 0) / known.length);
        estimates.push({
          lineKey,
          month,
          reason: ESTIMATE_AVERAGE_REASON,
          confidence: 0.3,
          kind: "estimate",
        });
      }
    });
    next[lineKey] = row;
  });
  return { cells: next, estimates };
}

/** Editable cells that hold no amount, so they can be highlighted for review. */
export function countEmptyCells(
  cells: Record<string, Record<string, number>>,
  lineKeys: string[],
  months: string[],
): number {
  return lineKeys.reduce(
    (count, key) =>
      count + months.filter((month) => normalizeAmount(cells[key]?.[month]) === 0).length,
    0,
  );
}

/** Dashboard revenue: every completed report is charged the same price. */
export function getReportRevenue(completedReports: number, pricePerReport: number): number {
  return normalizeAmount(Math.max(0, completedReports) * pricePerReport);
}
