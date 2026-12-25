import { AlertTriangle, CalendarX2, FileQuestion, Plus } from "lucide-react";
import { ReportDocument } from "@/components/report-document";
import { BinaryChoice, FormField } from "@/components/wizard/form-bits";
import { NextButton, StepActions } from "@/components/wizard/step-actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { DISCREPANCY_THRESHOLD } from "@/config/app";
import { useReport } from "@/lib/report-context";
import {
  ALL_LINES,
  countEmptyCells,
  getDiscrepancies,
  getHebrewMonth,
  getAllMonths,
  getReportPeriods,
  validatePersonalDetails,
} from "@/lib/report";

export function ReviewStep() {
  const { t } = useI18n();
  const {
    details,
    cells,
    customLines,
    files,
    flags,
    outOfPeriod,
    updateDetails,
    hasCompiled,
    reviewConfirmed,
    setReviewConfirmed,
    addCustomLine,
    updateCustomLabel,
    updateCell,
    setCurrentStep,
  } = useReport();
  const personalErrors = validatePersonalDetails(details);
  const personalValid = Object.keys(personalErrors).length === 0;
  const discrepancies = getDiscrepancies(cells, customLines, getAllMonths(details));
  const periods = getReportPeriods(details);
  const uncategorized = files.filter(
    (document) =>
      document.status === "problem" ||
      document.docType === "other" ||
      document.docType === "unreadable",
  );
  const hasEstimates = flags.some((flag) => flag.kind === "estimate");
  const emptyCount = countEmptyCells(
    cells,
    [
      ...ALL_LINES.map((line) => line.key).filter(
        (key) =>
          (details.hasSpouse || key !== "income_salary_spouse") &&
          (details.childUnder3BothWorking || key !== "exp_childcare_under_3"),
      ),
      ...customLines.map((line) => line.id),
    ],
    getAllMonths(details),
  );
  const fileName = (id: string) => files.find((document) => document.id === id)?.file.name ?? "";
  const show = (key: keyof typeof personalErrors) =>
    details[key] === "" ? undefined : personalErrors[key];
  if (!hasCompiled)
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center">
        <p>{t("processing")}</p>
        <Button className="mt-4" onClick={() => setCurrentStep(3)}>
          {t("continue")}
        </Button>
      </div>
    );

  return (
    <div>
      <div className="mx-auto mb-5 flex max-w-6xl items-start gap-3 rounded-2xl border border-warning-foreground/25 bg-warning p-4 text-warning-foreground">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p className="font-medium">{t("reviewWarning")}</p>
      </div>
      {discrepancies.length > 0 && (
        <div
          role="alert"
          className="mx-auto mb-5 flex max-w-6xl items-start gap-3 rounded-2xl border border-warning-foreground/30 bg-warning p-4 text-warning-foreground"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {t("discrepancyTitle")} (₪{DISCREPANCY_THRESHOLD.toLocaleString("he-IL")})
            </p>
            <p className="mt-1 text-sm leading-6">{t("discrepancyText")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
              {discrepancies.map((item) => (
                <li key={item.month}>
                  {getHebrewMonth(item.month)} {item.month.split("-")[0]}:{" "}
                  <span dir="ltr">
                    {item.balance > 0 ? "+" : ""}
                    {item.balance.toLocaleString("he-IL")} ₪
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {(outOfPeriod.length > 0 || uncategorized.length > 0) && (
        <div className="mx-auto mb-5 grid max-w-6xl gap-5 md:grid-cols-2">
          {outOfPeriod.length > 0 && (
            <section aria-labelledby="out-of-period-title" className="wizard-card p-5 sm:p-6">
              <h2
                id="out-of-period-title"
                className="flex items-center gap-2 font-heading text-lg font-bold text-primary"
              >
                <CalendarX2
                  className="size-5 shrink-0 text-warning-foreground"
                  aria-hidden="true"
                />
                {t("outOfPeriodTitle")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("outOfPeriodText")}</p>
              <ul className="mt-3 divide-y divide-border text-sm">
                {outOfPeriod.map((item, index) => (
                  <li
                    key={`${item.fileId}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">
                        {item.description || fileName(item.fileId)}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {fileName(item.fileId)}
                      </span>
                    </span>
                    <span className="shrink-0 text-end tabular-nums" dir="ltr">
                      <span className="block font-medium">
                        {item.amount.toLocaleString("he-IL")} ₪
                      </span>
                      <span className="block text-xs text-warning-foreground">{item.date}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {uncategorized.length > 0 && (
            <section aria-labelledby="misc-title" className="wizard-card p-5 sm:p-6">
              <h2
                id="misc-title"
                className="flex items-center gap-2 font-heading text-lg font-bold text-primary"
              >
                <FileQuestion
                  className="size-5 shrink-0 text-warning-foreground"
                  aria-hidden="true"
                />
                {t("miscTitle")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("miscText")}</p>
              <ul className="mt-3 divide-y divide-border text-sm">
                {uncategorized.map((document) => (
                  <li
                    key={document.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2"
                  >
                    <span className="min-w-0 truncate font-medium">{document.file.name}</span>
                    <span className="shrink-0 rounded-full bg-warning px-2.5 py-0.5 text-xs text-warning-foreground">
                      {document.status === "problem" || document.docType === "unreadable"
                        ? t("miscUnreadable")
                        : t("miscUncategorized")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      <section className="wizard-card mx-auto mb-5 max-w-6xl p-5 sm:p-8">
        <h2 className="font-heading text-2xl font-bold text-primary">{t("personalTitle")}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("personalText")}</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <FormField label={t("fullName")} htmlFor="rv-fullName" error={show("fullName")}>
            <Input
              id="rv-fullName"
              autoComplete="name"
              value={details.fullName}
              onChange={(event) => updateDetails("fullName", event.target.value)}
            />
          </FormField>
          <FormField label={t("idNumber")} htmlFor="rv-idNumber" error={show("idNumber")}>
            <Input
              id="rv-idNumber"
              inputMode="numeric"
              maxLength={9}
              dir="ltr"
              value={details.idNumber}
              onChange={(event) => updateDetails("idNumber", event.target.value.replace(/\D/g, ""))}
            />
          </FormField>
          <FormField label={t("address")} htmlFor="rv-address" error={show("address")}>
            <Input
              id="rv-address"
              autoComplete="street-address"
              value={details.address}
              onChange={(event) => updateDetails("address", event.target.value)}
            />
          </FormField>
          <FormField label={t("phone")} htmlFor="rv-phone" error={show("phone")}>
            <Input
              id="rv-phone"
              type="tel"
              autoComplete="tel"
              dir="ltr"
              value={details.phone}
              onChange={(event) => updateDetails("phone", event.target.value)}
            />
          </FormField>
          <BinaryChoice
            label={t("hasSpouse")}
            name="rv-hasSpouse"
            value={details.hasSpouse}
            onChange={(value) => updateDetails("hasSpouse", value)}
          />
          <FormField label={t("childrenCount")} htmlFor="rv-children" error={undefined}>
            <Input
              id="rv-children"
              type="number"
              min={0}
              max={30}
              value={details.childrenCount}
              onChange={(event) => updateDetails("childrenCount", Number(event.target.value))}
            />
          </FormField>
          <BinaryChoice
            label={t("under3")}
            name="rv-under3"
            value={details.childUnder3BothWorking}
            onChange={(value) => updateDetails("childUnder3BothWorking", value)}
          />
        </div>
      </section>
      <section
        className="wizard-card mx-auto mb-5 max-w-6xl p-5 sm:p-8"
        aria-labelledby="other-income-title"
      >
        <h2 id="other-income-title" className="font-heading text-2xl font-bold text-primary">
          {t("miscIncome")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("miscIncomeHint")}</p>
        <div className="mt-5 space-y-4">
          {customLines
            .filter((line) => line.section === "income")
            .map((line, index) => (
              <div
                key={line.id}
                className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <FormField
                  label={`${t("incomeSource")} ${index + 1}`}
                  htmlFor={`source-${line.id}`}
                  error={undefined}
                >
                  <Input
                    id={`source-${line.id}`}
                    value={line.label}
                    onChange={(event) => updateCustomLabel(line.id, event.target.value)}
                  />
                </FormField>
                {getAllMonths(details).map((month) => (
                  <FormField
                    key={month}
                    label={`${t("amount")} · ${getHebrewMonth(month)} ${month.split("-")[0]}`}
                    htmlFor={`amount-${line.id}-${month}`}
                    error={undefined}
                  >
                    <Input
                      id={`amount-${line.id}-${month}`}
                      type="number"
                      inputMode="decimal"
                      dir="ltr"
                      value={cells[line.id]?.[month] ?? 0}
                      onChange={(event) => updateCell(line.id, month, event.target.value)}
                    />
                  </FormField>
                ))}
              </div>
            ))}
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => addCustomLine("income")}
        >
          <Plus className="size-4" />
          {t("addMiscIncome")}
        </Button>
      </section>
      <div className="wizard-card mx-auto max-w-6xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4 text-xs" aria-label={t("review")}>
            <span className="flex items-center gap-2">
              <i className="size-4 rounded border border-border bg-paper" aria-hidden="true" />
              {t("legendAuto")}
            </span>
            <span className="flex items-center gap-2">
              <i className="size-4 rounded bg-warning" aria-hidden="true" />
              {t("legendLow")}
            </span>
            <span className="flex items-center gap-2">
              <i className="size-4 rounded bg-info" aria-hidden="true" />
              {t("legendManual")}
            </span>
            <span className="flex items-center gap-2">
              <i className="legend-swatch report-cell-estimate" aria-hidden="true" />
              {t("legendEstimate")}
            </span>
            <span className="flex items-center gap-2">
              <i
                className="legend-swatch report-cell-empty border border-border"
                aria-hidden="true"
              />
              {t("legendEmpty")}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addCustomLine("income")}
            >
              <Plus className="size-4" />
              {t("addIncome")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addCustomLine("expense")}
            >
              <Plus className="size-4" />
              {t("addExpense")}
            </Button>
          </div>
        </div>
        {(emptyCount > 0 || hasEstimates) && (
          <div className="mt-4 space-y-1 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
            {emptyCount > 0 && (
              <p data-testid="empty-count">
                <strong className="tabular-nums text-foreground">{emptyCount}</strong>{" "}
                {t("emptyCount")}
              </p>
            )}
            {hasEstimates && <p>{t("estimateNote")}</p>}
          </div>
        )}
      </div>
      <div
        className="mt-5 overflow-x-auto rounded-3xl bg-desk p-3 shadow-inner sm:p-7"
        role="region"
        aria-label={t("review")}
        tabIndex={0}
      >
        <div className="space-y-8">
          {periods.map((months, index) => (
            <div key={months[0]}>
              {periods.length > 1 && (
                <p className="mb-2 text-center text-sm font-semibold text-primary">
                  {t("reportOf")} {index + 1} {t("reportOfCount")} {periods.length}
                </p>
              )}
              <ReportDocument editable months={months} />
            </div>
          ))}
        </div>
      </div>
      <div className="wizard-card mx-auto mt-6 max-w-4xl p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Checkbox
            id="reviewConfirmed"
            checked={reviewConfirmed}
            disabled={!personalValid}
            onCheckedChange={(checked) => setReviewConfirmed(checked === true)}
          />
          <Label htmlFor="reviewConfirmed" className="cursor-pointer leading-7">
            {t("ack2")}
          </Label>
        </div>
        {!personalValid && (
          <p className="mt-3 text-sm text-destructive">{t("personalIncomplete")}</p>
        )}
      </div>
      <StepActions onBack={() => setCurrentStep(2)}>
        <NextButton disabled={!reviewConfirmed} onClick={() => setCurrentStep(5)} />
      </StepActions>
    </div>
  );
}
