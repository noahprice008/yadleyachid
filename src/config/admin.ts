/**
 * Admin dashboard settings. The login is a screen gate only: it runs in the browser, so it keeps
 * casual visitors out but is not real protection. The dashboard must only ever show aggregate
 * counts, never anything from a user's report or documents.
 */
export const ADMIN_USERNAME = "law";
export const ADMIN_PASSWORD = "law";

export interface AdminProduct {
  id: string;
  nameHe: string;
  nameEn: string;
  status: "active" | "soon";
}

/** Products shown in the dashboard. Only "active" ones have figures. */
export const ADMIN_PRODUCTS: AdminProduct[] = [
  {
    id: "income-expense",
    nameHe: "דו״ח הכנסות והוצאות",
    nameEn: "Income and expense report",
    status: "active",
  },
  {
    id: "assets-liabilities",
    nameHe: "דו״ח נכסים והתחייבויות",
    nameEn: "Assets and liabilities report",
    status: "soon",
  },
  { id: "annual-summary", nameHe: "דו״ח שנתי מרוכז", nameEn: "Annual summary", status: "soon" },
  { id: "requests", nameHe: "בקשות", nameEn: "Requests", status: "soon" },
];

/** Limits of the AI plan the reading workflow runs on. Usage is measured against these. */
export const AI_TIER = {
  provider: "Google Gemini",
  tierHe: "שכבת חינם",
  tierEn: "Free tier",
  requestsPerMinute: 15,
  requestsPerDay: 1500,
} as const;
