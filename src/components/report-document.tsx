import { forwardRef } from "react";
import { AlertCircle, AlertTriangle } from "lucide-react";
import {
  getDiscrepancies,
  getGroupedRows,
  getHebrewMonth,
  getMonthSectionTotal,
  getMonthlyBalance,
  getAllMonths,
  getReportPeriodLabel,
  getRowTotal,
  normalizeAmount,
} from "@/lib/report";
import { useReport } from "@/lib/report-context";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";
import type { ReportSection } from "@/lib/types";

export const DECLARATION =
  'הצהרת היחיד/ה: אני מצהיר/ה בזאת כי כל הפרטים הרשומים לעיל הם נכונים, ידוע לי כי אני מחויב למסור מידע מלא ומהימן וכי מסירת מידע חלקי או כוזב עלולה להוות עבירה פלילית בהתאם להוראות סעיף 346 לחוק חדלות פירעון ושיקום כלכלי התשע"ח-2018.';

function format(value: number): string {
  return new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 }).format(
    normalizeAmount(value),
  );
}

/**
 * The report sheet. The non-editable version is what gets exported to PDF, so it is sized to fit
 * one A4 page (794 x 1123 px at 96 dpi) for 2- and 6-month reports.
 */
export const ReportDocument = forwardRef<HTMLDivElement, { editable?: boolean; months?: string[] }>(
  function ReportDocument({ editable = false, months: monthsProp }, ref) {
    const {
      details,
      cells,
      flags,
      customLines,
      manualCells,
      signature,
      signedAt,
      updateCell,
      updateCustomLabel,
    } = useReport();
    const months = monthsProp ?? getAllMonths(details);
    const discrepancies = getDiscrepancies(cells, customLines, months);

    const renderTable = (title: string, section: ReportSection) => {
      const groups = getGroupedRows(section, customLines, details.householdSize);
      return (
        <section className="avoid-break mt-2.5">
          <h3 className="bg-primary px-3 py-1 font-heading text-sm font-bold text-primary-foreground">
            {title}
          </h3>
          <table className="w-full table-fixed border-collapse border border-border text-[10px]">
            <colgroup>
              <col style={{ width: "11%" }} />
              <col style={{ width: "30%" }} />
              {months.map((month) => (
                <col key={month} />
              ))}
              <col style={{ width: "10%" }} />
            </colgroup>
            <thead>
              <tr className="bg-secondary text-secondary-foreground">
                <th scope="col" className="border-e border-border px-1 py-0.5 text-start">
                  קטגוריה
                </th>
                <th scope="col" className="border-e border-border px-1 py-0.5 text-start">
                  {section === "income" ? "סוג ההכנסה" : "סוג ההוצאה"}
                </th>
                {months.map((month) => (
                  <th
                    scope="col"
                    key={month}
                    className="border-e border-border px-1 py-0.5 text-center"
                  >
                    {getHebrewMonth(month)} {month.split("-")[0]}
                  </th>
                ))}
                <th scope="col" className="px-1 py-0.5 text-center">
                  סה״כ
                </th>
              </tr>
            </thead>
            <tbody>
              {groups
                .filter((group) => group.rows.length > 0)
                .flatMap((group) =>
                  group.rows.map((row, rowIndex) => {
                    const customLine = customLines.find((item) => item.id === row.key);
                    const disabled =
                      (!details.hasSpouse && row.key === "income_salary_spouse") ||
                      (!details.childUnder3BothWorking && row.key === "exp_childcare_under_3");
                    return (
                      <tr key={row.key} className="border-b border-border">
                        {rowIndex === 0 && (
                          <th
                            scope="rowgroup"
                            rowSpan={group.rows.length}
                            className="border-e border-border bg-secondary/70 px-1 text-start align-middle text-[10px] font-bold text-primary"
                          >
                            {group.label}
                          </th>
                        )}
                        <th
                          scope="row"
                          className="border-e border-border bg-muted/40 px-1 py-px text-start font-medium leading-4"
                        >
                          {editable && customLine ? (
                            <input
                              aria-label={section === "income" ? "מקור ההכנסה" : "שם השורה"}
                              className="w-full rounded border border-input bg-paper p-1"
                              value={customLine.label}
                              onChange={(event) =>
                                updateCustomLabel(customLine.id, event.target.value)
                              }
                            />
                          ) : (
                            row.label
                          )}
                        </th>
                        {months.map((month) => {
                          const cellId = `${row.key}:${month}`;
                          const flag = flags.find(
                            (item) => item.lineKey === row.key && item.month === month,
                          );
                          const manual = manualCells.includes(cellId);
                          const value = cells[row.key]?.[month] ?? 0;
                          return (
                            <td
                              key={month}
                              className={cn(
                                "relative border-e border-border p-0 text-center",
                                !editable
                                  ? ""
                                  : manual
                                    ? "report-cell-manual"
                                    : flag?.kind === "estimate"
                                      ? "report-cell-estimate"
                                      : flag
                                        ? "report-cell-low"
                                        : value === 0 && !disabled
                                          ? "report-cell-empty"
                                          : "",
                              )}
                            >
                              {editable && flag && (
                                <span
                                  className="absolute end-0.5 top-0.5 cursor-help text-warning-foreground"
                                  title={flag.reason}
                                  aria-label={flag.reason}
                                >
                                  <AlertCircle className="size-3" />
                                </span>
                              )}
                              {editable ? (
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  dir="ltr"
                                  disabled={disabled}
                                  aria-label={`${row.label} ${month}`}
                                  title={
                                    value === 0 && !disabled && !flag
                                      ? "שדה ללא סכום. בדקו אם חסר נתון."
                                      : undefined
                                  }
                                  data-empty={value === 0 && !disabled ? "" : undefined}
                                  className="report-input disabled:cursor-not-allowed disabled:opacity-50"
                                  value={value}
                                  onChange={(event) =>
                                    updateCell(row.key, month, event.target.value)
                                  }
                                />
                              ) : (
                                <span className="block px-1 py-px tabular-nums" dir="ltr">
                                  {format(value)}
                                </span>
                              )}
                            </td>
                          );
                        })}
                        <td
                          className="bg-muted/35 px-1 py-px text-center font-bold tabular-nums"
                          dir="ltr"
                        >
                          {format(getRowTotal(cells, row.key, months))}
                        </td>
                      </tr>
                    );
                  }),
                )}
              <tr className="bg-secondary font-bold text-primary">
                <th
                  scope="row"
                  colSpan={2}
                  className="border-e border-border px-2 py-0.5 text-start"
                >
                  {section === "income" ? "סה״כ הכנסות" : "סה״כ הוצאות"}
                </th>
                {months.map((month) => (
                  <td
                    key={month}
                    className="border-e border-border px-1 py-0.5 text-center tabular-nums"
                    dir="ltr"
                  >
                    {format(getMonthSectionTotal(cells, customLines, section, month))}
                  </td>
                ))}
                <td className="px-1 py-0.5 text-center tabular-nums" dir="ltr">
                  {format(
                    months.reduce(
                      (sum, month) =>
                        sum + getMonthSectionTotal(cells, customLines, section, month),
                      0,
                    ),
                  )}
                </td>
              </tr>
              {section === "expense" && (
                <tr className="bg-muted/60 font-bold">
                  <th
                    scope="row"
                    colSpan={2}
                    className="border-e border-border px-2 py-0.5 text-start"
                  >
                    הפרש חודשי (הכנסות פחות הוצאות)
                  </th>
                  {months.map((month) => {
                    const flagged = discrepancies.some((item) => item.month === month);
                    return (
                      <td
                        key={month}
                        className={cn(
                          "border-e border-border px-1 py-0.5 text-center tabular-nums",
                          editable && flagged && "bg-warning text-warning-foreground",
                        )}
                        dir="ltr"
                      >
                        {editable && flagged && (
                          <AlertTriangle
                            className="me-1 inline size-3 align-text-bottom"
                            aria-label="פער חריג"
                          />
                        )}
                        {format(getMonthlyBalance(cells, customLines, month))}
                      </td>
                    );
                  })}
                  <td className="px-1 py-0.5 text-center tabular-nums" dir="ltr">
                    {format(
                      months.reduce(
                        (sum, month) => sum + getMonthlyBalance(cells, customLines, month),
                        0,
                      ),
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      );
    };

    return (
      <div
        ref={ref}
        data-report-sheet=""
        className="report-paper relative mx-auto w-[794px] max-w-none overflow-hidden p-6"
        dir="rtl"
        lang="he"
      >
        <header className="border-b-2 border-primary pb-2 text-center">
          <p className="text-[10px] tracking-wide text-muted-foreground">{BRAND.nameHe}</p>
          <h2 className="mt-1 font-heading text-lg font-bold text-primary">
            דו״ח על הכנסות והוצאות לחודשים {getReportPeriodLabel(months)}
          </h2>
        </header>
        <dl className="mt-2.5 grid grid-cols-2 gap-x-6 gap-y-1 rounded-md bg-secondary/60 px-3 py-2 text-[11px] leading-4">
          <div>
            <dt className="inline font-bold">בעניין היחיד: </dt>
            <dd className="inline">{details.fullName || "—"}</dd>
          </div>
          <div>
            <dt className="inline font-bold">ת.ז.: </dt>
            <dd className="inline" dir="ltr">
              {details.idNumber || "0"}
            </dd>
          </div>
          <div>
            <dt className="inline font-bold">מספר תיק ממונה: </dt>
            <dd className="inline" dir="ltr">
              {details.trusteeFileNumber || "0"}
            </dd>
          </div>
          <div>
            <dt className="inline font-bold">תיק חדל״פ: </dt>
            <dd className="inline" dir="ltr">
              {details.insolvencyFileNumber || "-"}
            </dd>
          </div>
        </dl>
        {renderTable("הכנסות התא המשפחתי", "income")}
        {renderTable("הוצאות התא המשפחתי", "expense")}
        <footer className="mt-3 border-t-2 border-primary pt-2 text-[10px] leading-4">
          <p>
            <strong>כתובת עדכנית של היחיד/ה:</strong> {details.address || "—"}
            <span className="mx-4" />
            <strong>מספר טלפון:</strong> <span dir="ltr">{details.phone || "—"}</span>
          </p>
          <p className="mt-1.5">{DECLARATION}</p>
          <div className="mt-2 flex items-end justify-between gap-8">
            <p>תאריך {signedAt || "__________"}</p>
            <div className="flex items-end gap-2">
              <span>חתימת היחיד/ה</span>
              {signature ? (
                <img src={signature} alt="חתימה" className="h-11 w-auto" />
              ) : (
                <span>__________________</span>
              )}
            </div>
          </div>
        </footer>
      </div>
    );
  },
);
