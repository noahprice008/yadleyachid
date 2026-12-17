import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { generateWordReport } from "@/lib/export-word";
import { createEmptyCells, getPeriodMonths } from "@/lib/report";
import type { CustomLine, ReportDetails } from "@/lib/types";

const details: ReportDetails = {
  fullName: "ישראל ישראלי",
  idNumber: "123456782",
  trusteeFileNumber: "1234567",
  insolvencyFileNumber: "55-123",
  periodMonths: 6,
  splitYear: false,
  startMonth: "2026-07",
  householdSize: 5,
  hasSpouse: true,
  childrenCount: 3,
  childUnder3BothWorking: true,
  address: "רחוב הדוגמה 1, תל אביב",
  phone: "0501234567",
  reminderEmail: "client@example.com",
  acknowledged: true,
};

describe("word export", () => {
  it("produces a document, and writes it to WORD_FIT_OUT for a manual page-count check", async () => {
    const months = getPeriodMonths(details.startMonth, details.periodMonths);
    const customLines: CustomLine[] = [
      { id: "c1", section: "income", label: "הכנסה נוספת" },
      { id: "c2", section: "expense", label: "הוצאה נוספת חריגה" },
    ];
    const cells = createEmptyCells(months, customLines);
    Object.keys(cells).forEach((key) =>
      months.forEach((month, index) => {
        cells[key]![month] = 1234.5 + index * 100;
      }),
    );
    const blob = await generateWordReport({ details, cells, customLines });
    expect(blob.size).toBeGreaterThan(1000);
    if (process.env["WORD_FIT_OUT"])
      writeFileSync(
        process.env["WORD_FIT_OUT"],
        Buffer.from(
          await new Promise<ArrayBuffer>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as ArrayBuffer);
            reader.onerror = () => reject(reader.error);
            reader.readAsArrayBuffer(blob);
          }),
        ),
      );
  });
});
