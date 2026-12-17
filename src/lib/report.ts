import { DISCREPANCY_THRESHOLD } from "@/config/app";
import type {
  CustomLine,
  DocType,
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
  { id: "food", label: "מזון והלבשה", section: "expense" },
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
  { key: "income_evacuee_grant", label: "מענק למפונים", section: "income", group: "benefits" },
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
  { key: "exp_food", label: "כלכלה (מזון)", section: "expense", group: "food" },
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
];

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
  return normalizeAmount(keys.reduce((sum, key) => sum + getRowTotal(cells, key, months), 0));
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
    return keys.reduce((sum, key) => sum + normalizeAmount(cells[key]?.[month]), 0);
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
  if (details.reminderEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(details.reminderEmail.trim()))
    errors.reminderEmail = "כתובת הדוא\"ל אינה תקינה";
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
            : line.label,
        custom: false,
      })),
  }));
  const last = groups[groups.length - 1];
  customLines
    .filter((line) => line.section === section)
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
  return normalizeAmount(keys.reduce((sum, key) => sum + normalizeAmount(cells[key]?.[month]), 0));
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
