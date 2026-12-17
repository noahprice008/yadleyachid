import { describe, expect, it } from "vitest";
import {
  canContinueFromReview,
  canDownload,
  createEmptyCells,
  getMonthlyBalance,
  getPeriodMonths,
  getRowTotal,
  getSectionTotal,
  INCOME_LINES,
  isValidIsraeliId,
  isValidTrusteeFileNumber,
  normalizeAmount,
  shouldIncludeSupportingDocument,
  validateDetails,
} from "@/lib/report";
import type { CustomLine, ReportDetails } from "@/lib/types";

const validDetails: ReportDetails = {
  fullName: "ישראל ישראלי",
  idNumber: "123456782",
  trusteeFileNumber: "123456",
  insolvencyFileNumber: "",
  periodMonths: 2,
  startMonth: "2026-12",
  householdSize: 4,
  hasSpouse: true,
  childrenCount: 2,
  childUnder3BothWorking: false,
  address: "רחוב הדוגמה 1, תל אביב",
  phone: "0501234567",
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
    cells["income_salary_self"] = { "2026-12": 1000, "2027-01": 1200, oneTime: 100 };
    cells["custom_income"] = { "2026-12": 200, "2027-01": 0, oneTime: 0 };
    cells["exp_rent"] = { "2026-12": 500, "2027-01": 500, oneTime: 0 };
    expect(getRowTotal(cells, "income_salary_self", months)).toBe(2300);
    expect(getSectionTotal(cells, INCOME_LINES, customLines, "income", months)).toBe(2500);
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
});
