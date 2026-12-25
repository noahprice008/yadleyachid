import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Check, LockKeyhole } from "lucide-react";
import { DetailsStep } from "@/components/wizard/details-step";
import { PaymentStep } from "@/components/wizard/payment-step";
import { UploadStep } from "@/components/wizard/upload-step";
import { ProcessingStep } from "@/components/wizard/processing-step";
import { ReviewStep } from "@/components/wizard/review-step";
import { DownloadStep } from "@/components/wizard/download-step";
import { BRAND } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/wizard")({
  head: () => ({
    meta: pageMeta(
      `הפקת דו״ח | ${BRAND.nameHe}`,
      "הזינו פרטים, העלו מסמכים, בדקו וערכו את דו״ח ההכנסות והוצאות והורידו אותו.",
    ),
  }),
  component: Wizard,
});

function Wizard() {
  const { t } = useI18n();
  const { currentStep } = useReport();
  const labels = [
    t("stepDetails"),
    t("stepPayment"),
    t("stepUpload"),
    t("processing"),
    t("review"),
    t("download"),
  ];
  const topRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(currentStep);
  // Each new step opens at its top instead of wherever the last one was scrolled to.
  useEffect(() => {
    if (shownStep.current === currentStep) return;
    shownStep.current = currentStep;
    const top = topRef.current;
    if (top && typeof top.scrollIntoView === "function")
      top.scrollIntoView({ block: "start", behavior: "instant" });
  }, [currentStep]);
  return (
    <div ref={topRef} className="bg-linear-to-b from-secondary/70 via-background to-background">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:pt-12">
        <header className="text-center">
          <h1 className="font-heading text-3xl font-bold text-balance text-primary sm:text-4xl">
            {t("wizardTitle")}
          </h1>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs text-muted-foreground shadow-xs sm:text-sm">
            <LockKeyhole className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            {t("wizardSubtitle")}
          </p>
        </header>
        <nav
          aria-label={t("wizardTitle")}
          className="wizard-card mx-auto mt-7 max-w-4xl px-4 py-4 sm:px-8 sm:py-6"
        >
          <ol className="flex items-center">
            {labels.map((label, index) => {
              const step = index + 1;
              const complete = currentStep > step;
              const active = currentStep === step;
              return (
                <li key={label} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-2 sm:min-w-20">
                    <span
                      className={cn(
                        "grid size-9 place-items-center rounded-full text-sm font-bold transition-all sm:size-10",
                        active
                          ? "bg-primary text-primary-foreground shadow-md ring-4 ring-primary/15"
                          : complete
                            ? "bg-primary/90 text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                      )}
                      aria-current={active ? "step" : undefined}
                    >
                      {complete ? <Check className="size-5" aria-hidden="true" /> : step}
                    </span>
                    <span
                      className={cn(
                        "hidden text-center text-xs whitespace-nowrap sm:block",
                        active
                          ? "font-bold text-primary"
                          : complete
                            ? "font-medium text-primary"
                            : "text-muted-foreground",
                      )}
                    >
                      {label}
                    </span>
                  </div>
                  {step < labels.length && (
                    <span
                      className={cn(
                        "mx-1.5 h-1 flex-1 rounded-full transition-colors sm:mb-6",
                        complete ? "bg-primary" : "bg-muted",
                      )}
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
          <p
            className="mt-3 text-center text-sm font-bold text-primary sm:hidden"
            aria-hidden="true"
          >
            <span className="tabular-nums">
              {currentStep}/{labels.length}
            </span>{" "}
            · {labels[currentStep - 1]}
          </p>
        </nav>
        <div key={currentStep} className="mt-8 animate-in fade-in duration-300">
          {currentStep === 1 ? (
            <DetailsStep />
          ) : currentStep === 2 ? (
            <PaymentStep />
          ) : currentStep === 3 ? (
            <UploadStep />
          ) : currentStep === 4 ? (
            <ProcessingStep />
          ) : currentStep === 5 ? (
            <ReviewStep />
          ) : (
            <DownloadStep />
          )}
        </div>
      </div>
    </div>
  );
}
