import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError, FormField } from "@/components/wizard/form-bits";
import { NextButton, StepActions } from "@/components/wizard/step-actions";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";
import { validateDetails } from "@/lib/report";
import type { ReportDetails, ReportLength } from "@/lib/types";

export function DetailsStep() {
  const { t } = useI18n();
  const { details, updateDetails, setCurrentStep } = useReport();
  const [errors, setErrors] = useState<Partial<Record<keyof ReportDetails, string>>>({});

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateDetails(details);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setCurrentStep(2);
  };

  const errorProps = (key: keyof ReportDetails) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-4xl">
      <div className="wizard-card p-6 sm:p-10">
        <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">
          {t("detailsIntro")}
        </h2>
        <p className="mt-2 text-muted-foreground">{t("detailsIntroText")}</p>
        <div className="mt-8 max-w-sm">
          <FormField label={t("intakeEmail")} htmlFor="reminderEmail" error={errors.reminderEmail}>
            <Input
              id="reminderEmail"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={details.reminderEmail}
              onChange={(event) => updateDetails("reminderEmail", event.target.value)}
              {...errorProps("reminderEmail")}
            />
          </FormField>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{t("intakeEmailHint")}</p>
        </div>

        <div className="mt-8 grid gap-6 border-t border-border pt-8 sm:grid-cols-2">
          <FormField
            label={t("trusteeFile")}
            htmlFor="trusteeFileNumber"
            error={errors.trusteeFileNumber}
          >
            <Input
              id="trusteeFileNumber"
              inputMode="numeric"
              maxLength={7}
              dir="ltr"
              value={details.trusteeFileNumber}
              onChange={(event) =>
                updateDetails("trusteeFileNumber", event.target.value.replace(/\D/g, ""))
              }
              {...errorProps("trusteeFileNumber")}
            />
          </FormField>
          <FormField label={t("insolvencyFile")} htmlFor="insolvencyFileNumber" error={undefined}>
            <Input
              id="insolvencyFileNumber"
              dir="ltr"
              value={details.insolvencyFileNumber}
              onChange={(event) => updateDetails("insolvencyFileNumber", event.target.value)}
            />
          </FormField>
        </div>

        <fieldset className="mt-8 border-t border-border pt-8">
          <legend className="float-start mb-3 w-full font-semibold text-primary">
            {t("reportLength")}
          </legend>
          <div className="clear-both grid grid-cols-2 gap-4">
            {([2, 6] as ReportLength[]).map((length) => (
              <label
                key={length}
                className={`flex min-h-20 cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 px-4 text-lg font-semibold transition-all ${details.periodMonths === length ? "border-primary bg-secondary text-primary shadow-sm ring-4 ring-primary/10" : "border-border bg-card hover:border-primary/40 hover:bg-muted"}`}
              >
                <input
                  type="radio"
                  name="periodMonths"
                  value={length}
                  checked={details.periodMonths === length}
                  disabled={details.splitYear && length === 6}
                  onChange={() => updateDetails("periodMonths", length)}
                  className="size-5 accent-primary"
                />
                {t(length === 2 ? "twoMonths" : "sixMonths")}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-3 text-sm">
          <div className="flex items-start gap-2">
            <Checkbox
              id="splitYear"
              checked={details.splitYear}
              onCheckedChange={(checked) => {
                const on = checked === true;
                updateDetails("splitYear", on);
                if (on) updateDetails("periodMonths", 2);
              }}
            />
            <Label
              htmlFor="splitYear"
              className="cursor-pointer text-sm leading-6 text-muted-foreground"
            >
              {t("splitYearLabel")}
            </Label>
          </div>
          {details.splitYear && (
            <p className="mt-2 rounded-lg bg-secondary p-3 leading-6 text-secondary-foreground">
              {t("splitYearNote")}
            </p>
          )}
        </div>
        <div className="mt-6 max-w-sm">
          <FormField
            label={t(details.splitYear ? "startMonthYear" : "startMonth")}
            htmlFor="startMonth"
            error={errors.startMonth}
          >
            <Input
              id="startMonth"
              type="month"
              dir="ltr"
              value={details.startMonth}
              onChange={(event) => updateDetails("startMonth", event.target.value)}
              {...errorProps("startMonth")}
            />
          </FormField>
        </div>

        <fieldset className="mt-9 border-t border-border pt-8">
          <legend className="float-start mb-4 w-full font-heading text-xl font-bold text-primary">
            {t("household")}
          </legend>
          <div className="clear-both grid gap-6 sm:grid-cols-2">
            <FormField
              label={t("householdSize")}
              htmlFor="householdSize"
              error={errors.householdSize}
            >
              <Input
                id="householdSize"
                type="number"
                min={1}
                max={30}
                value={details.householdSize}
                onChange={(event) => updateDetails("householdSize", Number(event.target.value))}
                {...errorProps("householdSize")}
              />
            </FormField>
          </div>
        </fieldset>

        <p className="mt-8 rounded-xl bg-secondary p-4 text-sm leading-6 text-secondary-foreground">
          {t("autoReadNote")}
        </p>

        <div className="mt-6 rounded-xl border border-primary/15 bg-secondary p-5">
          <div className="flex items-start gap-3">
            <Checkbox
              id="acknowledged"
              checked={details.acknowledged}
              onCheckedChange={(checked) => updateDetails("acknowledged", checked === true)}
              aria-describedby={errors.acknowledged ? "acknowledged-error" : undefined}
            />
            <Label htmlFor="acknowledged" className="cursor-pointer leading-7">
              {t("ack1")}
            </Label>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 ps-9 text-sm">
            <Link to="/terms" className="text-primary underline">
              {t("terms")}
            </Link>
            <Link to="/privacy" className="text-primary underline">
              {t("privacy")}
            </Link>
            <Link to="/disclaimer" className="text-primary underline">
              {t("disclaimer")}
            </Link>
          </div>
          <FieldError id="acknowledged-error" message={errors.acknowledged} />
        </div>
      </div>
      <StepActions>
        <NextButton type="submit" />
      </StepActions>
    </form>
  );
}
