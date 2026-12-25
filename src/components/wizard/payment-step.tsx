import { CreditCard, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepActions } from "@/components/wizard/step-actions";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";

/** Free preview only: no Morning request or payment confirmation is created. */
export function PaymentStep() {
  const { t } = useI18n();
  const { setCurrentStep } = useReport();
  return (
    <div className="mx-auto max-w-2xl">
      <section className="wizard-card p-6 sm:p-10">
        <span className="grid size-14 place-items-center rounded-2xl bg-secondary">
          <CreditCard className="size-7 text-primary" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-heading text-2xl font-bold text-primary sm:text-3xl">
          {t("paymentTitle")}
        </h2>
        <p className="mt-3 leading-7 text-muted-foreground">{t("paymentIntro")}</p>
        <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-border bg-secondary p-5">
          <span className="font-medium text-primary">{t("paymentAmount")}</span>
          <strong dir="ltr" className="text-3xl tabular-nums text-primary">
            ₪0
          </strong>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-border p-4 text-sm leading-6 text-muted-foreground">
          <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>{t("paymentTestNote")}</p>
        </div>
        <p className="mt-5 text-sm leading-6 text-muted-foreground">{t("paymentMorningNote")}</p>
      </section>
      <StepActions onBack={() => setCurrentStep(1)}>
        <Button
          type="button"
          className="h-auto min-h-12 rounded-xl px-5 py-3 text-base whitespace-normal"
          onClick={() => setCurrentStep(3)}
        >
          {t("paymentContinue")}
        </Button>
      </StepActions>
    </div>
  );
}
