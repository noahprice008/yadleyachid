import { AlertTriangle, Plus } from "lucide-react";
import { ReportDocument } from "@/components/report-document";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";

export function ReviewStep() {
  const { t } = useI18n();
  const { hasCompiled, reviewConfirmed, setReviewConfirmed, addCustomLine, setCurrentStep } =
    useReport();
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
      <div className="mx-auto mb-5 flex max-w-6xl items-start gap-3 rounded-xl border border-warning-foreground/25 bg-warning p-4 text-warning-foreground">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p className="font-medium">{t("reviewWarning")}</p>
      </div>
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
        <ReportDocument editable />
      </div>
      <div className="mx-auto mt-6 max-w-4xl rounded-xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <Checkbox
            id="reviewConfirmed"
            checked={reviewConfirmed}
            onCheckedChange={(checked) => setReviewConfirmed(checked === true)}
          />
          <Label htmlFor="reviewConfirmed" className="cursor-pointer leading-7">
            {t("ack2")}
          </Label>
        </div>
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
