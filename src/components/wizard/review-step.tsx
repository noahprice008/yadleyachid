import { AlertTriangle, Plus } from "lucide-react";
import { ReportDocument } from "@/components/report-document";
import { BinaryChoice, FormField } from "@/components/wizard/form-bits";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { IS_MOCK } from "@/lib/api";
import { DISCREPANCY_THRESHOLD } from "@/config/app";
import { useReport } from "@/lib/report-context";
import {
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
    updateDetails,
    hasCompiled,
    reviewConfirmed,
    setReviewConfirmed,
    addCustomLine,
    setCurrentStep,
  } = useReport();
  const personalErrors = validatePersonalDetails(details);
  const personalValid = Object.keys(personalErrors).length === 0;
  const discrepancies = getDiscrepancies(cells, customLines, getAllMonths(details));
  const periods = getReportPeriods(details);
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
      {IS_MOCK && (
        <div
          role="status"
          className="mx-auto mb-5 max-w-6xl rounded-xl border-2 border-destructive/40 bg-destructive/10 p-4 font-medium text-destructive"
        >
          {t("demoBanner")}
        </div>
      )}
      <div className="mx-auto mb-5 flex max-w-6xl items-start gap-3 rounded-xl border border-warning-foreground/25 bg-warning p-4 text-warning-foreground">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p className="font-medium">{t("reviewWarning")}</p>
      </div>
      {discrepancies.length > 0 && (
        <div
          role="alert"
          className="mx-auto mb-5 flex max-w-6xl items-start gap-3 rounded-xl border border-warning-foreground/30 bg-warning p-4 text-warning-foreground"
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
      <section className="mx-auto mb-5 max-w-6xl rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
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
      <div className="mx-auto max-w-6xl rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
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
      </div>
      <div
        className="mt-5 overflow-x-auto rounded-2xl bg-desk p-3 shadow-inner sm:p-7"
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
      <div className="mx-auto mt-6 max-w-4xl rounded-xl border border-border bg-card p-5">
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
      <div className="mt-6 flex justify-between">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(2)}>
          {t("back")}
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={!reviewConfirmed}
          onClick={() => setCurrentStep(5)}
        >
          {t("continue")}
        </Button>
      </div>
    </div>
  );
}
