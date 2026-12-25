import { describe, expect, it } from "vitest";
import JSZip from "jszip";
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
  it("exports miscellaneous sources and their amounts without the removed category label", async () => {
    const customLines: CustomLine[] = [
      { id: "income_evacuee_grant", section: "income", label: "מתנה" },
      { id: "custom_income_refund", section: "income", label: "החזר" },
    ];
    const blob = await generateWordReport({
      details,
      customLines,
      months: ["2026-07", "2026-08"],
      cells: {
        income_evacuee_grant: { "2026-07": 175 },
        custom_income_refund: { "2026-07": 250 },
      },
    });
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    const zip = await JSZip.loadAsync(buffer);
    const xml = await zip.file("word/document.xml")!.async("string");
    expect(xml).toContain("מתנה");
    expect(xml).toContain("החזר");
    expect(xml).toContain(">175<");
    expect(xml).toContain(">250<");
    expect(xml).toContain(">425<");
    expect(xml).not.toContain("מענק למפונים");
  });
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
