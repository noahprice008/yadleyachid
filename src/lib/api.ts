import { mockCompile, mockExtract } from "@/lib/mock";
import type {
  CompileResponse,
  ExtractResponse,
  ExtractionRecord,
  ReportDetails,
} from "@/lib/types";

const USE_MOCK = import.meta.env["VITE_USE_MOCK"] !== "false";
const BASE_URL =
  (import.meta.env["VITE_N8N_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ?? "";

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
  if (USE_MOCK) return mockExtract(index, details.startMonth, details.periodMonths);
  const body = new FormData();
  body.append("file", file);
  body.append("periodStart", details.startMonth);
  body.append("periodMonths", String(details.periodMonths));
  const response = await fetch(`${requireBaseUrl()}/extract`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(30_000),
  });
  return parseResponse<ExtractResponse>(response);
}

export async function compileReport(
  details: ReportDetails,
  extractions: ExtractionRecord[],
): Promise<CompileResponse> {
  if (USE_MOCK) return mockCompile(details, extractions);
  const items = extractions.flatMap((record) => record.items);
  const response = await fetch(`${requireBaseUrl()}/compile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      periodStart: details.startMonth,
      periodMonths: details.periodMonths,
      household: details.householdSize,
      items,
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
