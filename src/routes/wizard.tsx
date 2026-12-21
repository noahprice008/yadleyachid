import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { DetailsStep } from "@/components/wizard/details-step";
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
  const labels = [t("stepDetails"), t("stepUpload"), t("processing"), t("review"), t("download")];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="text-center">
        <h1 className="font-heading text-4xl font-bold text-primary">{t("wizardTitle")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("wizardSubtitle")}</p>
      </header>
      <nav aria-label={t("wizardTitle")} className="mx-auto mt-8 max-w-4xl pb-2">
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
                      "grid size-9 place-items-center rounded-full border-2 text-sm font-bold",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : complete
                          ? "border-primary bg-secondary text-primary"
                          : "border-border bg-card text-muted-foreground",
                    )}
                    aria-current={active ? "step" : undefined}
                  >
                    {complete ? <Check className="size-5" aria-hidden="true" /> : step}
                  </span>
                  <span
                    className={cn(
                      "text-center text-xs whitespace-nowrap",
                      "hidden sm:block",
                      active ? "font-bold text-primary" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </span>
                </div>
                {step < labels.length && (
                  <span
                    className={cn(
                      "mx-1 h-0.5 flex-1 sm:mb-6",
                      currentStep > step ? "bg-primary" : "bg-border",
                    )}
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-center text-sm font-bold text-primary sm:hidden" aria-hidden="true">
          <span className="tabular-nums">
            {currentStep}/{labels.length}
          </span>{" "}
          · {labels[currentStep - 1]}
        </p>
      </nav>
      <div className="mt-8">
        {currentStep === 1 ? (
          <DetailsStep />
        ) : currentStep === 2 ? (
          <UploadStep />
        ) : currentStep === 3 ? (
          <ProcessingStep />
        ) : currentStep === 4 ? (
          <ReviewStep />
        ) : (
          <DownloadStep />
        )}
      </div>
    </div>
  );
}
