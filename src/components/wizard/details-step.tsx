import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";
import { validateDetails } from "@/lib/report";
import type { ReportDetails, ReportLength } from "@/lib/types";

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  return message ? (
    <p id={id} role="alert" className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

function FormField({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="mt-2">{children}</div>
      <FieldError id={`${htmlFor}-error`} message={error} />
    </div>
  );
}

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
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-9">
        <h2 className="font-heading text-3xl font-bold text-primary">{t("detailsIntro")}</h2>
        <p className="mt-2 text-muted-foreground">{t("detailsIntroText")}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <FormField label={t("fullName")} htmlFor="fullName" error={errors.fullName}>
            <Input
              id="fullName"
              autoComplete="name"
              value={details.fullName}
              onChange={(event) => updateDetails("fullName", event.target.value)}
              {...errorProps("fullName")}
            />
          </FormField>
          <FormField label={t("idNumber")} htmlFor="idNumber" error={errors.idNumber}>
            <Input
              id="idNumber"
              inputMode="numeric"
              maxLength={9}
              dir="ltr"
              value={details.idNumber}
              onChange={(event) => updateDetails("idNumber", event.target.value.replace(/\D/g, ""))}
              {...errorProps("idNumber")}
            />
          </FormField>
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

        <fieldset className="mt-8">
          <legend className="font-semibold text-primary">{t("reportLength")}</legend>
          <div className="mt-3 grid grid-cols-2 gap-4">
            {([2, 6] as ReportLength[]).map((length) => (
              <label
                key={length}
                className={`flex min-h-20 cursor-pointer items-center justify-center gap-3 rounded-xl border-2 px-4 text-lg font-semibold transition-colors ${details.periodMonths === length ? "border-primary bg-secondary text-primary" : "border-border bg-background hover:bg-muted"}`}
              >
                <input
                  type="radio"
                  name="periodMonths"
                  value={length}
                  checked={details.periodMonths === length}
                  onChange={() => updateDetails("periodMonths", length)}
                  className="size-5 accent-primary"
                />
                {t(length === 2 ? "twoMonths" : "sixMonths")}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 max-w-sm">
          <FormField label={t("startMonth")} htmlFor="startMonth" error={errors.startMonth}>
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

        <fieldset className="mt-9 border-t border-border pt-7">
          <legend className="px-0 font-heading text-2xl font-bold text-primary">
            {t("household")}
          </legend>
          <div className="grid gap-6 sm:grid-cols-2">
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
            <FormField label={t("childrenCount")} htmlFor="childrenCount" error={undefined}>
              <Input
                id="childrenCount"
                type="number"
                min={0}
                max={30}
                value={details.childrenCount}
                onChange={(event) => updateDetails("childrenCount", Number(event.target.value))}
              />
            </FormField>
            <BinaryChoice
              label={t("hasSpouse")}
              name="hasSpouse"
              value={details.hasSpouse}
              onChange={(value) => updateDetails("hasSpouse", value)}
            />
            <BinaryChoice
              label={t("under3")}
              name="childUnder3"
              value={details.childUnder3BothWorking}
              onChange={(value) => updateDetails("childUnder3BothWorking", value)}
            />
          </div>
        </fieldset>

        <div className="mt-8 grid gap-6 sm:grid-cols-[1.4fr_0.6fr]">
          <FormField label={t("address")} htmlFor="address" error={errors.address}>
            <Input
              id="address"
              autoComplete="street-address"
              value={details.address}
              onChange={(event) => updateDetails("address", event.target.value)}
              {...errorProps("address")}
            />
          </FormField>
          <FormField label={t("phone")} htmlFor="phone" error={errors.phone}>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              dir="ltr"
              value={details.phone}
              onChange={(event) => updateDetails("phone", event.target.value)}
              {...errorProps("phone")}
            />
          </FormField>
        </div>

        <div className="mt-8 rounded-xl bg-secondary p-5">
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
      <div className="mt-6 flex justify-end">
        <Button type="submit" size="lg" className="min-h-12 px-8">
          {t("continue")}
        </Button>
      </div>
    </form>
  );
}

function BinaryChoice({
  label,
  name,
  value,
  onChange,
}: {
  label: string;
  name: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 flex gap-2">
        {[true, false].map((option) => (
          <label
            key={String(option)}
            className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 ${value === option ? "border-primary bg-secondary text-primary" : "bg-background"}`}
          >
            <input
              className="size-4 accent-primary"
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {t(option ? "yes" : "no")}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
