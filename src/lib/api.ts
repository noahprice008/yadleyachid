import { mockCompile, mockExtract } from "@/lib/mock";
import { getTotalMonths } from "@/lib/report";
import type {
  CompileResponse,
  ExtractResponse,
  ExtractionRecord,
  ReportDetails,
} from "@/lib/types";

// Real reading is the default. The built-in demo (invented figures) runs only when VITE_USE_MOCK=true.
const USE_MOCK = import.meta.env["VITE_USE_MOCK"] === "true";
/** True while the app runs on built-in demo data instead of reading real documents. */
export const IS_MOCK = USE_MOCK;
const BASE_URL =
  (
    (import.meta.env["VITE_N8N_BASE_URL"] as string | undefined) ||
    "https://n8n.elevex.digital/webhook/yad"
  ).replace(/\/$/, "");

function requireBaseUrl(): string {
  if (!BASE_URL) throw new Error("VITE_N8N_BASE_URL is not configured");
  return BASE_URL;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return (await response.json()) as T;
}

export async function extractDocument(
  file: File,
  details: ReportDetails,
  index: number,
): Promise<ExtractResponse> {
  if (USE_MOCK) return mockExtract(index, details.startMonth, getTotalMonths(details));
  const body = new FormData();
  body.append("file", file);
  body.append("periodStart", details.startMonth);
  body.append("periodMonths", String(getTotalMonths(details)));
  const response = await fetch(`${requireBaseUrl()}/extract`, {
    method: "POST",
    body,
    // Reading a long statement can take over a minute.
    signal: AbortSignal.timeout(170_000),
  });
  return parseResponse<ExtractResponse>(response);
}

export async function compileReport(
  details: ReportDetails,
  extractions: ExtractionRecord[],
): Promise<CompileResponse> {
  if (USE_MOCK) return mockCompile(details, extractions);
  const items = extractions.flatMap((record) =>
    record.items.map((item) => ({ ...item, fileId: record.fileId })),
  );
  const documents = extractions.map((record) => ({
    fileId: record.fileId,
    docType: record.docType,
    periodCovered: record.periodCovered,
  }));
  const response = await fetch(`${requireBaseUrl()}/compile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      periodStart: details.startMonth,
      periodMonths: getTotalMonths(details),
      household: details.householdSize,
      items,
      documents,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  return parseResponse<CompileResponse>(response);
}

export async function reportProblem(errorCode: string, step: string): Promise<void> {
  if (USE_MOCK) return;
  await fetch(`${requireBaseUrl()}/report-problem`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ errorCode, step, browser: navigator.userAgent }),
    signal: AbortSignal.timeout(10_000),
  });
}

/**
 * Schedules a single reminder email. This is the only thing the app ever asks the service to keep:
 * the email address and the send date, nothing from the report or documents.
 */
export async function scheduleReminder(email: string, months: 2 | 6): Promise<void> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return;
  }
  const response = await fetch(`${requireBaseUrl()}/reminder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, months }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
}
