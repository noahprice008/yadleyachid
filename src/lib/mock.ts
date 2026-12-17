import { createEmptyCells, getAllMonths, getPeriodMonths } from "@/lib/report";
import { BRAND } from "@/config/brand";
import type {
  CompileResponse,
  DocType,
  ExtractResponse,
  ExtractionRecord,
  ReportDetails,
} from "@/lib/types";

const DOC_TYPES: DocType[] = [
  "bank_statement",
  "credit_card",
  "payslip",
  "utility_bill",
  "rent",
  "receipt",
];

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function mockExtract(
  index: number,
  periodStart: string,
  periodMonths: number,
): Promise<ExtractResponse> {
  await delay(450 + index * 90);
  const months = getPeriodMonths(periodStart, periodMonths);
  const docType = DOC_TYPES[index % DOC_TYPES.length] ?? "other";
  const covered = index < 3 ? months : [months[index % months.length] ?? months[0] ?? periodStart];
  const items =
    docType === "bank_statement"
      ? months.map((date, itemIndex) => ({
          date: `${date}-05`,
          description: "Salary",
          amount: 12500 + itemIndex * 120,
          direction: "income" as const,
          lineKey: "income_salary_self",
          confidence: 0.97,
        }))
      : docType === "credit_card"
        ? months.map((date) => ({
            date: `${date}-12`,
            description: "Supermarket",
            amount: 3200,
            direction: "expense" as const,
            lineKey: "exp_food",
            confidence: 0.72,
          }))
        : [];
  return { ok: true, docType, periodCovered: covered, items, issues: [] };
}

export async function mockCompile(
  details: ReportDetails,
  extractions: ExtractionRecord[],
): Promise<CompileResponse> {
  await delay(700);
  const months = getAllMonths(details);
  const cells = createEmptyCells(months);
  // DEMO DATA ONLY: invented figures so the screens and exports can be tested without the real
  // extraction service. Lines with no supporting document in the demo (car, rental income, etc.) stay 0.
  const monthly: Record<string, number> = {
    income_salary_self: 12500,
    income_salary_spouse: details.hasSpouse ? 6800 : 0,
    income_child_allowance: details.childrenCount > 0 ? 1200 : 0,
    exp_rent: 5200,
    exp_municipal_water: 840,
    exp_food: 2500 + details.householdSize * 175,
    exp_telecom: 460,
    exp_gas: 110,
    exp_house_committee: 160,
    exp_electricity: 620,
    exp_clothing: 450,
    exp_education_culture: 540,
    exp_trustee_payment: 800,
    exp_work_transport: 240,
    exp_childcare_under_3: details.childUnder3BothWorking ? 2400 : 0,
    exp_medical: 260,
  };

  Object.entries(monthly).forEach(([key, amount]) => {
    const row = cells[key];
    if (!row) return;
    months.forEach((month, index) => {
      row[month] = amount + (index % 2 === 0 ? 0 : key === "exp_food" ? 140 : 0);
    });
  });
  const grants = cells["income_one_time_grants"];
  const firstMonth = months[0];
  if (grants && firstMonth) grants[firstMonth] = 1800;

  const missingMonths = { bank: [] as string[], creditCard: [] as string[] };
  months.forEach((month) => {
    if (
      !extractions.some(
        (record) => record.docType === "bank_statement" && record.periodCovered.includes(month),
      )
    )
      missingMonths.bank.push(month);
    if (
      !extractions.some(
        (record) => record.docType === "credit_card" && record.periodCovered.includes(month),
      )
    )
      missingMonths.creditCard.push(month);
  });

  return {
    cells,
    flags: [
      {
        lineKey: "exp_food",
        month: months[0] ?? details.startMonth,
        reason: "הסכום זוהה מכמה קבלות ומומלץ לבדוק אותו מול המקור",
        confidence: 0.62,
      },
    ],
    missingMonths,
  };
}

export async function createDemoFiles(): Promise<File[]> {
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  const names = [
    "01-bank-statements.pdf",
    "02-credit-cards.pdf",
    "03-payslips.pdf",
    "04-electricity.pdf",
    "05-rent.pdf",
    "06-receipts.pdf",
  ];
  return Promise.all(
    names.map(async (name, index) => {
      const pdf = await PDFDocument.create();
      const page = pdf.addPage([595, 842]);
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      page.drawText(`${BRAND.nameEn} - demo document`, { x: 56, y: 760, size: 22, font });
      page.drawText(`Document ${index + 1}: ${name}`, { x: 56, y: 710, size: 13, font });
      page.drawText("Generated locally for the interactive demo. No personal data.", {
        x: 56,
        y: 680,
        size: 11,
        font,
      });
      const bytes = await pdf.save();
      const copy = new Uint8Array(bytes);
      return new File([copy.buffer], name, { type: "application/pdf" });
    }),
  );
}
