import { describe, expect, it } from "vitest";
import {
  canContinueFromReview,
  canDownload,
  countEmptyCells,
  createEmptyCells,
  fillFromStatements,
  filterReceiptsByDate,
  getReportRevenue,
  isDateWithinPeriod,
  resolveLineKey,
  getDiscrepancies,
  getGroupedRows,
  getMonthlyBalance,
  getReportPeriods,
  getAllMonths,
  getPeriodMonths,
  getRowTotal,
  getSectionTotal,
  INCOME_LINES,
  isValidIsraeliId,
  isValidTrusteeFileNumber,
  normalizeAmount,
  shouldIncludeSupportingDocument,
  validateDetails,
  validatePersonalDetails,
  EXPENSE_LINES,
} from "@/lib/report";
import { REPORT_PRICE_NIS } from "@/config/app";
import type {
  CustomLine,
  DocType,
  ExtractedItem,
  ExtractionRecord,
  ReportDetails,
} from "@/lib/types";

const validDetails: ReportDetails = {
  fullName: "ישראל ישראלי",
  idNumber: "123456782",
  trusteeFileNumber: "123456",
  insolvencyFileNumber: "",
  periodMonths: 2,
  splitYear: false,
  startMonth: "2026-12",
  householdSize: 4,
  hasSpouse: true,
  childrenCount: 2,
  childUnder3BothWorking: false,
  address: "רחוב הדוגמה 1, תל אביב",
  phone: "0501234567",
  reminderEmail: "client@example.com",
  acknowledged: true,
};

describe("report rules", () => {
  it("validates Israeli ID check digits", () => {
    expect(isValidIsraeliId("123456782")).toBe(true);
    expect(isValidIsraeliId("123456780")).toBe(false);
    expect(isValidIsraeliId("123")).toBe(false);
  });

  it("requires a six- or seven-digit trustee file number", () => {
    expect(isValidTrusteeFileNumber("123456")).toBe(true);
    expect(isValidTrusteeFileNumber("1234567")).toBe(true);
    expect(isValidTrusteeFileNumber("12345")).toBe(false);
    expect(isValidTrusteeFileNumber("12345678")).toBe(false);
  });

  it("generates consecutive months across a year boundary", () => {
    expect(getPeriodMonths("2026-12", 2)).toEqual(["2026-12", "2027-01"]);
    expect(getPeriodMonths("2026-11", 6)).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
      "2027-03",
      "2027-04",
    ]);
  });

  it("normalizes blank and invalid amounts to zero", () => {
    expect(normalizeAmount("")).toBe(0);
    expect(normalizeAmount(undefined)).toBe(0);
    expect(normalizeAmount("not-a-number")).toBe(0);
  });

  it("recalculates row, section and balance totals including custom rows", () => {
    const months = ["2026-12", "2027-01"];
    const customLines: CustomLine[] = [{ id: "custom_income", section: "income", label: "Bonus" }];
    const cells = createEmptyCells(months, customLines);
    cells["income_salary_self"] = { "2026-12": 1000, "2027-01": 1200 };
    cells["custom_income"] = { "2026-12": 200, "2027-01": 0 };
    cells["exp_rent"] = { "2026-12": 500, "2027-01": 500 };
    expect(getRowTotal(cells, "income_salary_self", months)).toBe(2200);
    expect(getSectionTotal(cells, INCOME_LINES, customLines, "income", months)).toBe(2400);
    expect(getMonthlyBalance(cells, customLines, "2026-12")).toBe(700);
  });

  it("includes all documents for two months but only bank and payslips for six", () => {
    expect(shouldIncludeSupportingDocument("receipt", 2, "done")).toBe(true);
    expect(shouldIncludeSupportingDocument("receipt", 6, "done")).toBe(false);
    expect(shouldIncludeSupportingDocument("bank_statement", 6, "done")).toBe(true);
    expect(shouldIncludeSupportingDocument("payslip", 6, "done")).toBe(true);
    expect(shouldIncludeSupportingDocument("unreadable", 2, "done")).toBe(false);
  });

  it("requires the review and download confirmations", () => {
    expect(canContinueFromReview(false)).toBe(false);
    expect(canContinueFromReview(true)).toBe(true);
    expect(canDownload(true, false)).toBe(false);
    expect(canDownload(true, true)).toBe(true);
  });

  it("requires the first acknowledgement in details validation", () => {
    expect(validateDetails({ ...validDetails, acknowledged: false }).acknowledged).toBeDefined();
    expect(validateDetails(validDetails)).toEqual({});
  });

  it("flags months where income and expenses differ by more than 2,000 in either direction", () => {
    const months = ["2026-12", "2027-01", "2027-02"];
    const cells = createEmptyCells(months);
    cells["income_salary_self"] = { "2026-12": 10000, "2027-01": 10000, "2027-02": 10000 };
    cells["exp_rent"] = { "2026-12": 8000, "2027-01": 8001, "2027-02": 13000 };
    expect(getDiscrepancies(cells, [], months)).toEqual([{ month: "2027-02", balance: -3000 }]);
    cells["exp_rent"] = { "2026-12": 7999, "2027-01": 8000, "2027-02": 10000 };
    expect(getDiscrepancies(cells, [], months)).toEqual([{ month: "2026-12", balance: 2001 }]);
  });

  it("uses consolidated lines and no longer has the safe-room or one-time column lines", () => {
    const keys = EXPENSE_LINES.map((line) => line.key);
    expect(keys).toContain("exp_telecom");
    expect(keys).toContain("exp_municipal_water");
    expect(keys).not.toContain("exp_mamad");
    expect(keys).not.toContain("exp_mobile");
    expect(keys).not.toContain("exp_water");
    expect(createEmptyCells(["2026-12"])["exp_rent"]).toEqual({ "2026-12": 0 });
  });

  it("groups every line under a category and appends custom lines to the last group", () => {
    const custom: CustomLine[] = [{ id: "custom_x", section: "expense", label: "x" }];
    const groups = getGroupedRows("expense", custom, 4);
    expect(groups.flatMap((group) => group.rows).length).toBe(EXPENSE_LINES.length + 1);
    expect(groups.at(-1)?.rows.at(-1)?.key).toBe("custom_x");
    expect(
      groups.flatMap((group) => group.rows).find((row) => row.key === "exp_food")?.label,
    ).toContain("4");
  });

  it("validates personal details separately from the start details", () => {
    expect(validatePersonalDetails(validDetails)).toEqual({});
    const blank = { ...validDetails, fullName: "", idNumber: "", address: "", phone: "" };
    expect(Object.keys(validatePersonalDetails(blank)).sort()).toEqual(
      ["address", "fullName", "idNumber", "phone"].sort(),
    );
    expect(validateDetails({ ...validDetails, fullName: "", idNumber: "" })).toEqual({});
  });

  it("splits a year into six consecutive 2-month reports, across a year boundary", () => {
    const year = { ...validDetails, splitYear: true, startMonth: "2026-09" };
    expect(getAllMonths(year)).toHaveLength(12);
    const periods = getReportPeriods(year);
    expect(periods).toHaveLength(6);
    expect(periods[0]).toEqual(["2026-09", "2026-10"]);
    expect(periods[2]).toEqual(["2027-01", "2027-02"]);
    expect(periods[5]).toEqual(["2027-07", "2027-08"]);
    expect(getReportPeriods(validDetails)).toEqual([["2026-12", "2027-01"]]);
    expect(validateDetails(year)).toEqual({});
  });
});

describe("categories, receipt dates and estimates", () => {
  const months = ["2026-12", "2027-01"];
  const item = (over: Partial<ExtractedItem>): ExtractedItem => ({
    date: "2026-12-10",
    description: "x",
    amount: 100,
    direction: "expense",
    lineKey: "exp_food",
    confidence: 0.9,
    ...over,
  });
  const record = (docType: DocType, items: ExtractedItem[], fileId = "f"): ExtractionRecord => ({
    ok: true,
    fileId,
    docType,
    periodCovered: months,
    items,
    issues: [],
  });

  it("puts household and miscellaneous expenses under כלכלה", () => {
    expect(resolveLineKey(item({ lineKey: "exp_household" }), "receipt")).toBe("exp_food");
    expect(resolveLineKey(item({ lineKey: "misc" }), "credit_card")).toBe("exp_food");
    expect(resolveLineKey(item({ lineKey: "exp_rent" }), "receipt")).toBe("exp_rent");
  });

  it("puts amounts from unreadable or uncategorized files on the miscellaneous line", () => {
    expect(resolveLineKey(item({ lineKey: "unknown" }), "unreadable")).toBe("exp_misc");
    expect(resolveLineKey(item({ lineKey: "" }), "other")).toBe("exp_misc");
    expect(EXPENSE_LINES.map((line) => line.key)).toContain("exp_misc");
  });

  it("accepts receipts up to 3 days outside the period and rejects later ones", () => {
    expect(isDateWithinPeriod("2026-11-28", months)).toBe(true);
    expect(isDateWithinPeriod("2026-11-27", months)).toBe(false);
    expect(isDateWithinPeriod("2027-02-03", months)).toBe(true);
    expect(isDateWithinPeriod("04/02/2027", months)).toBe(false);
    expect(isDateWithinPeriod("15/01/2027", months)).toBe(true);
  });

  it("leaves out-of-period receipts out but never date-checks bank statements", () => {
    const result = filterReceiptsByDate(
      [
        record("receipt", [item({ date: "2026-10-01" }), item({ date: "2026-12-05" })], "r"),
        record("bank_statement", [item({ date: "2026-10-01" })], "b"),
      ],
      months,
    );
    expect(result.records[0]?.items).toHaveLength(1);
    expect(result.records[1]?.items).toHaveLength(1);
    expect(result.outOfPeriod).toEqual([
      { fileId: "r", date: "2026-10-01", description: "x", amount: 100 },
    ]);
  });

  it("fills a month without receipts from the statements and flags it as an estimate", () => {
    const cells = createEmptyCells(months);
    cells["exp_food"] = { "2026-12": 2400, "2027-01": 0 };
    const records = [
      record("credit_card", [
        item({ date: "2027-01-08", amount: 900 }),
        item({ date: "2027-01-20", amount: 650 }),
      ]),
    ];
    const filled = fillFromStatements(cells, records, months);
    expect(filled.cells["exp_food"]).toEqual({ "2026-12": 2400, "2027-01": 1550 });
    expect(filled.estimates).toEqual([
      expect.objectContaining({ lineKey: "exp_food", month: "2027-01", kind: "estimate" }),
    ]);
    const averaged = fillFromStatements(cells, [], months);
    expect(averaged.cells["exp_food"]?.["2027-01"]).toBe(2400);
    expect(averaged.cells["exp_gas"]?.["2027-01"]).toBe(0);
  });

  it("counts fields that have no amount", () => {
    const cells = createEmptyCells(months);
    cells["exp_rent"] = { "2026-12": 3000, "2027-01": 0 };
    expect(countEmptyCells(cells, ["exp_rent", "exp_gas"], months)).toBe(3);
  });

  it("charges 20 NIS for every completed report", () => {
    expect(REPORT_PRICE_NIS).toBe(20);
    expect(getReportRevenue(37, REPORT_PRICE_NIS)).toBe(740);
    expect(getReportRevenue(0, REPORT_PRICE_NIS)).toBe(0);
  });
});
