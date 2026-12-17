import type {
  CustomLine,
  DocType,
  FileStatus,
  ReportDetails,
  ReportLength,
  ReportSection,
} from "@/lib/types";

export const ONE_TIME_KEY = "oneTime";

export interface ReportLine {
  key: string;
  label: string;
  section: ReportSection;
}

export const INCOME_LINES: ReportLine[] = [
  { key: "income_salary_self", label: "משכורת (נטו): היחיד", section: "income" },
  { key: "income_salary_spouse", label: "משכורת (נטו) בת/בן הזוג", section: "income" },
  { key: "income_evacuee_grant", label: "מענק למפונים", section: "income" },
  { key: "income_pension", label: "פנסיה", section: "income" },
  { key: "income_rent", label: "הכנסה משכר דירה", section: "income" },
  {
    key: "income_national_insurance",
    label: "קצבאות מהמוסד לביטוח לאומי (כולל נכות)",
    section: "income",
  },
  { key: "income_child_allowance", label: "קצבת ילדים", section: "income" },
  { key: "income_reserve_duty", label: "הכנסות נוספות: מילואים", section: "income" },
  { key: "income_one_time_grants", label: "מענקים (מילואים ומפונים) חד פעמי", section: "income" },
];

export const EXPENSE_LINES: ReportLine[] = [
  { key: "exp_rent", label: "שכר דירה", section: "expense" },
  { key: "exp_mortgage", label: "משכנתא", section: "expense" },
  { key: "exp_municipal_tax", label: "מיסי עירייה", section: "expense" },
  { key: "exp_food", label: "כלכלה (מזון)", section: "expense" },
  { key: "exp_phone_internet", label: "טלפון, כבלים ואינטרנט", section: "expense" },
  { key: "exp_mobile", label: "טלפון נייד", section: "expense" },
  { key: "exp_gas", label: "גז", section: "expense" },
  { key: "exp_house_committee", label: "ועד בית", section: "expense" },
  { key: "exp_water", label: "מים", section: "expense" },
  { key: "exp_electricity", label: "חשמל (כולל הטענת רכב)", section: "expense" },
  { key: "exp_clothing", label: "הלבשה", section: "expense" },
  { key: "exp_car_maintenance", label: "אחזקת רכב", section: "expense" },
  { key: "exp_education_culture", label: "חינוך ותרבות", section: "expense" },
  { key: "exp_travel_fuel", label: "נסיעות, דלק", section: "expense" },
  { key: "exp_trustee_payment", label: "תשלום לממונה", section: "expense" },
  { key: "exp_exceptional_medical", label: "הוצאות רפואיות חריגות", section: "expense" },
  {
    key: "exp_work_transport",
    label: "הוצאות נסיעה לעבודה (לא משולמות ע״י המעביד), תחבורה ציבורית",
    section: "expense",
  },
  {
    key: "exp_childcare_under_3",
    label: "הוצאות טיפול יום בילדים עד גיל 3 (כששני בני הזוג עובדים)",
    section: "expense",
  },
  { key: "exp_medical", label: "רפואי", section: "expense" },
  { key: "exp_other_exceptional", label: "הוצאות נוספות חריגות", section: "expense" },
  { key: "exp_mamad", label: "ציוד לממ״ד", section: "expense" },
];

export const ALL_LINES = [...INCOME_LINES, ...EXPENSE_LINES];

export function getPeriodMonths(startMonth: string, length: ReportLength): string[] {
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
    lines.map((line) => [
      line.key,
      Object.fromEntries([...months, ONE_TIME_KEY].map((month) => [month, 0])),
    ]),
  );
}

export function getRowTotal(
  cells: Record<string, Record<string, number>>,
  lineKey: string,
  months: string[],
): number {
  const row = cells[lineKey] ?? {};
  return normalizeAmount(
    [...months, ONE_TIME_KEY].reduce((sum, month) => sum + normalizeAmount(row[month]), 0),
  );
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

export function validateDetails(
  details: ReportDetails,
): Partial<Record<keyof ReportDetails, string>> {
  const errors: Partial<Record<keyof ReportDetails, string>> = {};
  if (!details.fullName.trim()) errors.fullName = "יש להזין שם מלא";
  if (!isValidIsraeliId(details.idNumber))
    errors.idNumber = "יש להזין מספר תעודת זהות תקין בן 9 ספרות";
  if (!isValidTrusteeFileNumber(details.trusteeFileNumber))
    errors.trusteeFileNumber = "מספר תיק ממונה חייב להכיל 6 או 7 ספרות";
  if (getPeriodMonths(details.startMonth, details.periodMonths).length !== details.periodMonths)
    errors.startMonth = "יש לבחור חודש ושנה";
  if (!details.address.trim()) errors.address = "יש להזין כתובת עדכנית";
  if (!/^0\d{8,9}$/.test(details.phone.replace(/[-\s]/g, "")))
    errors.phone = "יש להזין מספר טלפון ישראלי תקין";
  if (details.householdSize < 1) errors.householdSize = "מספר הנפשות חייב להיות לפחות 1";
  if (!details.acknowledged) errors.acknowledged = "יש לקרוא ולאשר את ההצהרה כדי להמשיך";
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
