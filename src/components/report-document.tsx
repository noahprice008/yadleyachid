import { forwardRef } from "react";
import { AlertCircle } from "lucide-react";
import {
  EXPENSE_LINES,
  getHebrewMonth,
  getMonthlyBalance,
  getPeriodMonths,
  getReportPeriodLabel,
  getRowTotal,
  getSectionTotal,
  INCOME_LINES,
  normalizeAmount,
  ONE_TIME_KEY,
  type ReportLine,
} from "@/lib/report";
import { useReport } from "@/lib/report-context";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

const DECLARATION =
  'הצהרת היחיד/ה: אני מצהיר/ה בזאת כי כל הפרטים הרשומים לעיל הם נכונים, ידוע לי כי אני מחויב למסור מידע מלא ומהימן וכי מסירת מידע חלקי או כוזב עלולה להוות עבירה פלילית בהתאם להוראות סעיף 346 לחוק חדלות פירעון ושיקום כלכלי התשע"ח-2018.';

function format(value: number): string {
  return new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 }).format(
    normalizeAmount(value),
  );
}

export const ReportDocument = forwardRef<HTMLDivElement, { editable?: boolean }>(
  function ReportDocument({ editable = false }, ref) {
    const { details, cells, flags, customLines, manualCells, updateCell, updateCustomLabel } =
      useReport();
    const months = getPeriodMonths(details.startMonth, details.periodMonths);

    const renderRows = (lines: ReportLine[], section: "income" | "expense") => {
      const custom = customLines
        .filter((line) => line.section === section)
        .map((line) => ({ key: line.id, label: line.label, section }));
      return [...lines, ...custom].map((line) => {
        const customLine = customLines.find((item) => item.id === line.key);
        const disabled =
          (!details.hasSpouse && line.key === "income_salary_spouse") ||
          (!details.childUnder3BothWorking && line.key === "exp_childcare_under_3");
        const label =
          line.key === "exp_food"
            ? `${line.label}, למספר נפשות ${details.householdSize}`
            : line.label;
        return (
          <tr key={line.key} className="border-b border-border">
            <th
              scope="row"
              className="min-w-52 border-e border-border bg-muted/45 px-3 py-2 text-start text-xs font-medium leading-5"
            >
              {editable && customLine ? (
                <input
                  aria-label="שם השורה"
                  className="w-full rounded border border-input bg-paper p-2"
                  value={customLine.label}
                  onChange={(event) => updateCustomLabel(customLine.id, event.target.value)}
                />
              ) : (
                label
              )}
            </th>
            {[...months, ONE_TIME_KEY].map((month) => {
              const cellId = `${line.key}:${month}`;
              const flag = flags.find((item) => item.lineKey === line.key && item.month === month);
              const manual = manualCells.includes(cellId);
              const value = cells[line.key]?.[month] ?? 0;
              return (
                <td
                  key={month}
                  className={cn(
                    "relative border-e border-border p-1 text-center",
                    manual ? "report-cell-manual" : flag ? "report-cell-low" : "",
                  )}
                >
                  {flag && (
                    <span
                      className="absolute end-1 top-1 cursor-help text-warning-foreground"
                      title={flag.reason}
                      aria-label={flag.reason}
                    >
                      <AlertCircle className="size-3.5" />
                    </span>
                  )}
                  {editable ? (
                    <input
                      type="number"
                      inputMode="decimal"
                      dir="ltr"
                      disabled={disabled}
                      aria-label={`${label} ${month}`}
                      className="report-input disabled:cursor-not-allowed disabled:opacity-50"
                      value={value}
                      onChange={(event) => updateCell(line.key, month, event.target.value)}
                    />
                  ) : (
                    <span className="block px-2 py-2 text-xs tabular-nums" dir="ltr">
                      {format(value)}
                    </span>
                  )}
                </td>
              );
            })}
            <td
              className="bg-muted/35 px-2 py-2 text-center text-xs font-bold tabular-nums"
              dir="ltr"
            >
              {format(getRowTotal(cells, line.key, months))}
            </td>
          </tr>
        );
      });
    };

    const renderTable = (title: string, lines: ReportLine[], section: "income" | "expense") => (
      <section className="mt-5 avoid-break">
        <h3 className="bg-primary px-4 py-2.5 font-heading text-lg font-bold text-primary-foreground">
          {title}
        </h3>
        <table className="w-full border-collapse border border-border text-xs" dir="rtl">
          <thead>
            <tr className="bg-secondary text-secondary-foreground">
              <th scope="col" className="border-e border-border px-3 py-2 text-start">
                {section === "income" ? "סוג ההכנסה" : "סוג ההוצאה"}
              </th>
              {months.map((month) => (
                <th
                  scope="col"
                  key={month}
                  className="border-e border-border px-2 py-2 text-center"
                >
                  {getHebrewMonth(month)}
                  <span className="block text-[10px]">{month.split("-")[0]}</span>
                </th>
              ))}
              <th scope="col" className="border-e border-border px-2 py-2 text-center">
                חד פעמי
              </th>
              <th scope="col" className="px-2 py-2 text-center">
                סה״כ שורה
              </th>
            </tr>
          </thead>
          <tbody>
            {renderRows(lines, section)}
            <tr className="bg-secondary font-bold text-primary">
              <th scope="row" className="border-e border-border px-3 py-3 text-start">
                {section === "income" ? "סה״כ הכנסות" : "סה״כ הוצאות"}
              </th>
              {[...months, ONE_TIME_KEY].map((month) => {
                const keys = [
                  ...lines.map((line) => line.key),
                  ...customLines.filter((line) => line.section === section).map((line) => line.id),
                ];
                const total = keys.reduce(
                  (sum, key) => sum + normalizeAmount(cells[key]?.[month]),
                  0,
                );
                return (
                  <td
                    key={month}
                    className="border-e border-border px-2 py-3 text-center tabular-nums"
                    dir="ltr"
                  >
                    {format(total)}
                  </td>
                );
              })}
              <td className="px-2 py-3 text-center tabular-nums" dir="ltr">
                {format(getSectionTotal(cells, lines, customLines, section, months))}
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    );

    return (
      <div ref={ref} className="report-paper mx-auto w-[794px] max-w-none p-8" dir="rtl" lang="he">
        <header className="border-b-2 border-primary pb-5 text-center">
          <p className="text-xs tracking-wide text-muted-foreground">{BRAND.nameHe}</p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-primary">
            דו״ח על הכנסות והוצאות לחודשים {getReportPeriodLabel(months)}
          </h2>
        </header>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 rounded-lg bg-secondary/60 p-4 text-xs leading-5">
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
        {renderTable("טבלה 1: הכנסות התא המשפחתי", INCOME_LINES, "income")}
        {renderTable("טבלה 2: הוצאות התא המשפחתי", EXPENSE_LINES, "expense")}
        <section className="mt-5 avoid-break">
          <h3 className="bg-secondary px-4 py-2 font-heading text-base font-bold text-primary">
            שורת עזר: יתרה חודשית (הכנסות פחות הוצאות)
          </h3>
          <table className="w-full border-collapse border border-border text-xs">
            <tbody>
              <tr>
                <th
                  scope="row"
                  className="min-w-52 border-e border-border bg-muted/45 px-3 py-2 text-start font-medium"
                >
                  יתרה חודשית
                </th>
                {months.map((month) => (
                  <td
                    key={month}
                    className="border-e border-border px-2 py-2 text-center font-bold tabular-nums"
                    dir="ltr"
                  >
                    {format(getMonthlyBalance(cells, customLines, month))}
                  </td>
                ))}
                <td className="border-e border-border px-2 py-2 text-center text-muted-foreground">
                  —
                </td>
                <td className="px-2 py-2 text-center font-bold tabular-nums" dir="ltr">
                  {format(
                    getSectionTotal(cells, INCOME_LINES, customLines, "income", months) -
                      getSectionTotal(cells, EXPENSE_LINES, customLines, "expense", months),
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
        <footer className="mt-7 border-t-2 border-primary pt-5 text-xs leading-6">
          <p>
            <strong>כתובת עדכנית של היחיד/ה:</strong> {details.address || "—"}
          </p>
          <p className="mt-1">
            <strong>מספר טלפון:</strong> <span dir="ltr">{details.phone || "—"}</span>
          </p>
          <p className="mt-5 leading-6">{DECLARATION}</p>
          <div className="mt-6 flex justify-between gap-8">
            <p>תאריך __________</p>
            <p>חתימת היחיד/ה __________</p>
          </div>
        </footer>
      </div>
    );
  },
);
