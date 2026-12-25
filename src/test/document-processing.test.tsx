import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportProvider, useReport } from "@/lib/report-context";
import { compileReport, extractDocument } from "@/lib/api";
import {
  getGroupedRows,
  getMonthSectionTotal,
  getMonthlyBalance,
  getSectionTotal,
  INCOME_LINES,
} from "@/lib/report";

vi.mock("@/lib/api", () => ({ extractDocument: vi.fn(), compileReport: vi.fn() }));
const file = (name: string) => new File([name], name, { type: "image/png", lastModified: 123 });
const result = {
  ok: true,
  docType: "receipt" as const,
  periodCovered: ["2026-01"],
  items: [],
  issues: [],
};
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(extractDocument).mockResolvedValue(result);
  vi.mocked(compileReport).mockImplementation(async () => ({
    cells: { income_evacuee_grant: { "2026-01": 100 } },
    flags: [],
    missingMonths: { bank: [], creditCard: [] },
  }));
});
const setup = () => renderHook(() => useReport(), { wrapper: ReportProvider });
describe("independent document processing", () => {
  it("skips unchanged files and compilation on back/forward navigation, and rejects duplicates", async () => {
    const { result: hook } = setup();
    act(() => hook.current.addFiles([file("a.png"), file("a.png"), file("b.png")]));
    expect(hook.current.files).toHaveLength(2);
    await act(() => hook.current.processDocuments());
    act(() => hook.current.setCurrentStep(2));
    act(() => hook.current.setCurrentStep(3));
    await act(() => hook.current.processDocuments());
    expect(extractDocument).toHaveBeenCalledTimes(2);
    expect(compileReport).toHaveBeenCalledTimes(1);
  });
  it("reads only a replacement, keeps other records and manual edits, and removes records from compilation", async () => {
    const { result: hook } = setup();
    act(() => hook.current.addFiles([file("a.png"), file("b.png")]));
    await act(() => hook.current.processDocuments());
    act(() => {
      hook.current.updateCell("income_salary_self", "2026-01", 900);
      hook.current.addCustomLine("income");
    });
    const custom = hook.current.customLines.find((line) => line.id.startsWith("custom_"))!;
    act(() => {
      hook.current.updateCustomLabel(custom.id, "Gift");
      hook.current.updateCell(custom.id, "2026-01", 250);
    });
    const id = hook.current.files[0]!.id;
    await act(() => hook.current.replaceAndProcess(id, file("replacement.png")));
    expect(extractDocument).toHaveBeenCalledTimes(3);
    expect(vi.mocked(compileReport).mock.lastCall?.[1]).toHaveLength(2);
    expect(hook.current.cells["income_salary_self"]?.["2026-01"]).toBe(900);
    expect(hook.current.cells[custom.id]?.["2026-01"]).toBe(250);
    expect(hook.current.customLines.find((line) => line.id === custom.id)?.label).toBe("Gift");
    act(() => hook.current.removeFile(id));
    await act(() => hook.current.processDocuments());
    expect(extractDocument).toHaveBeenCalledTimes(3);
    expect(vi.mocked(compileReport).mock.lastCall?.[1]).toHaveLength(1);
  });
  it("does not automatically retry failed documents; retries only the selected failure", async () => {
    const { result: hook } = setup();
    vi.mocked(extractDocument).mockRejectedValueOnce(new Error("failed"));
    act(() => hook.current.addFiles([file("failed.png"), file("good.png")]));
    await act(() => hook.current.processDocuments());
    const failed = hook.current.files.find((doc) => doc.status === "problem")!;
    expect(failed).toBeDefined();
    await act(() => hook.current.processDocuments());
    expect(extractDocument).toHaveBeenCalledTimes(2);
    await act(() => hook.current.retryDocument(failed.id));
    expect(extractDocument).toHaveBeenCalledTimes(3);
    expect(hook.current.files.every((doc) => doc.status === "done")).toBe(true);
  });
  it("recompiles period changes using retained results without reading files again", async () => {
    const { result: hook } = setup();
    act(() => hook.current.addFiles([file("a.png")]));
    await act(() => hook.current.processDocuments());
    act(() => hook.current.updateDetails("startMonth", "2026-02"));
    await act(() => hook.current.processDocuments());
    expect(extractDocument).toHaveBeenCalledTimes(1);
    expect(compileReport).toHaveBeenCalledTimes(2);
  });
});
describe("miscellaneous income", () => {
  it("preserves the legacy amount, supports multiple sources and counts each source once in every total", () => {
    const lines = [
      { id: "income_evacuee_grant", section: "income" as const, label: "Gift" },
      { id: "custom_income_2", section: "income" as const, label: "Refund" },
    ];
    const cells = { income_evacuee_grant: { "2026-01": 100 }, custom_income_2: { "2026-01": 250 } };
    expect(INCOME_LINES.find((line) => line.key === "income_evacuee_grant")?.label).toBe(
      "הכנסות אחרות",
    );
    expect(getMonthSectionTotal(cells, lines, "income", "2026-01")).toBe(350);
    expect(getSectionTotal(cells, INCOME_LINES, lines, "income", ["2026-01"])).toBe(350);
    expect(getMonthlyBalance(cells, lines, "2026-01")).toBe(350);
    const rows = getGroupedRows("income", lines).flatMap((group) => group.rows);
    expect(rows.filter((row) => row.key === "income_evacuee_grant")).toEqual([
      { key: "income_evacuee_grant", label: "Gift", custom: true },
    ]);
    expect(rows.some((row) => row.label === "Refund")).toBe(true);
  });
});
