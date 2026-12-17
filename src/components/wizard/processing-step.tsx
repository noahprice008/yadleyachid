import { useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, FileText, LoaderCircle, RotateCcw, Upload } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ACCEPTED_FILE_EXTENSIONS } from "@/config/app";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";
import { getHebrewMonth } from "@/lib/report";

export function ProcessingStep() {
  const { t } = useI18n();
  const {
    files,
    processing,
    processingError,
    hasCompiled,
    missingMonths,
    processDocuments,
    replaceAndProcess,
    chooseManualEntry,
    setCurrentStep,
  } = useReport();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void processDocuments();
  }, [processDocuments]);

  const completed = files.filter(
    (document) => document.status === "done" || document.status === "problem",
  ).length;
  const progress = files.length ? Math.round((completed / files.length) * 100) : 0;
  const problemFiles = files.filter(
    (document) => document.status === "problem" || document.issues.length > 0,
  );
  const hasMissing = missingMonths.bank.length > 0 || missingMonths.creditCard.length > 0;
  const needsAttention = hasCompiled && (problemFiles.length > 0 || hasMissing);

  return (
    <div className="mx-auto max-w-4xl">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-9">
        <div className="text-center">
          <LoaderCircle
            className={`mx-auto size-12 text-primary ${processing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <h2 className="mt-4 font-heading text-3xl font-bold text-primary">
            {t("processingTitle")}
          </h2>
          <p className="mt-2 text-muted-foreground">{t("processingText")}</p>
        </div>
        <div className="mt-8">
          <div className="mb-2 flex justify-between text-sm">
            <span>{t("overallProgress")}</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <Progress value={progress} aria-label={t("overallProgress")} />
        </div>
        <ul className="mt-7 space-y-3" aria-live="polite">
          {files.map((document) => (
            <li
              key={document.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border p-4"
            >
              <FileText className="size-6 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{document.file.name}</p>
                {document.attempts > 1 && document.status === "reading" && (
                  <p className="text-xs text-muted-foreground">
                    {t("tryAgain")} {document.attempts - 1}
                  </p>
                )}
              </div>
              <span className="flex items-center gap-2 text-sm">
                {document.status === "done" ? (
                  <CheckCircle2 className="size-5 text-success-foreground" aria-hidden="true" />
                ) : document.status === "problem" ? (
                  <AlertCircle className="size-5 text-destructive" aria-hidden="true" />
                ) : document.status === "reading" ? (
                  <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden="true" />
                ) : null}
                {t(document.status)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {processingError && (
        <Alert className="mt-6 border-destructive/30 bg-destructive/10 text-destructive">
          <AlertCircle className="size-5" />
          <AlertTitle>{t("errorTitle")}</AlertTitle>
          <AlertDescription className="text-destructive">{processingError}</AlertDescription>
        </Alert>
      )}

      {needsAttention && (
        <Alert className="mt-6 border-warning-foreground/30 bg-warning text-warning-foreground">
          <AlertCircle className="size-5" />
          <AlertTitle className="text-lg">{t("attention")}</AlertTitle>
          <AlertDescription className="text-warning-foreground">
            <p className="mt-1">{t("attentionText")}</p>
            <div className="mt-4 space-y-4">
              {problemFiles.map((document) => (
                <div key={document.id} className="rounded-lg bg-card/70 p-4">
                  <p className="font-medium">{document.file.name}</p>
                  <p className="mt-1 text-sm">{document.issues.join(" ")}</p>
                  <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-warning-foreground/30 px-4 text-sm font-medium">
                    <Upload className="size-4" />
                    {t("reupload")}
                    <input
                      type="file"
                      className="sr-only"
                      accept={ACCEPTED_FILE_EXTENSIONS}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void replaceAndProcess(document.id, file);
                      }}
                    />
                  </label>
                </div>
              ))}
              {missingMonths.bank.length > 0 && (
                <MissingCoverage
                  text={t("missingBank")}
                  months={missingMonths.bank}
                  onUpload={() => setCurrentStep(2)}
                  onManual={chooseManualEntry}
                />
              )}
              {missingMonths.creditCard.length > 0 && (
                <MissingCoverage
                  text={t("missingCredit")}
                  months={missingMonths.creditCard}
                  onUpload={() => setCurrentStep(2)}
                  onManual={chooseManualEntry}
                />
              )}
            </div>
            {problemFiles.length > 0 && (
              <Button type="button" variant="outline" className="mt-4" onClick={chooseManualEntry}>
                {t("manualEntry")}
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={processing}
          onClick={() => setCurrentStep(2)}
        >
          {t("back")}
        </Button>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={processing}
            onClick={() => void processDocuments()}
          >
            <RotateCcw className="size-4" />
            {t("reprocess")}
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={processing || !hasCompiled || needsAttention}
            onClick={() => setCurrentStep(4)}
          >
            {t("continue")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function MissingCoverage({
  text,
  months,
  onUpload,
  onManual,
}: {
  text: string;
  months: string[];
  onUpload: () => void;
  onManual: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="rounded-lg bg-card/70 p-4">
      <p className="font-medium">{text}</p>
      <p className="mt-1 text-sm">
        {months.map((month) => `${getHebrewMonth(month)} ${month.split("-")[0] ?? ""}`).join(", ")}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onUpload}>
          <Upload className="size-4" />
          {t("reupload")}
        </Button>
        <Button type="button" variant="outline" onClick={onManual}>
          {t("manualEntry")}
        </Button>
      </div>
    </div>
  );
}
