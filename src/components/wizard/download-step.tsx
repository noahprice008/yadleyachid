import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Files,
  FileSignature,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";
import { ReportDocument } from "@/components/report-document";
import { ReminderBox } from "@/components/reminder-box";
import { SignaturePad } from "@/components/signature-pad";
import { StepActions } from "@/components/wizard/step-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { deliverFile } from "@/lib/download";
import { useI18n } from "@/lib/i18n";
import { getReportPeriods } from "@/lib/report";
import { useReport } from "@/lib/report-context";

type DownloadKind = "pdf" | "word" | "packet";
type BlobState = Record<DownloadKind, Blob | null>;

export function DownloadStep() {
  const { t } = useI18n();
  const {
    details,
    cells,
    customLines,
    files,
    signature,
    signedAt,
    setSignature,
    downloadConfirmed,
    setDownloadConfirmed,
    setCurrentStep,
    resetAll,
  } = useReport();
  const sheetsRef = useRef<HTMLDivElement>(null);
  const periods = useMemo(() => getReportPeriods(details), [details]);
  const multi = periods.length > 1;
  const [blobs, setBlobs] = useState<BlobState>({ pdf: null, word: null, packet: null });
  const [preparing, setPreparing] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      setPreparing(true);
      setError("");
      try {
        const [
          { generatePdfReport },
          { generateWordReport },
          { generateSupportingPacket },
          bundle,
        ] = await Promise.all([
          import("@/lib/export-pdf"),
          import("@/lib/export-word"),
          import("@/lib/export-packet"),
          import("@/lib/export-bundle"),
        ]);
        const sheets = Array.from(
          sheetsRef.current?.querySelectorAll<HTMLDivElement>("[data-report-sheet]") ?? [],
        );
        if (sheets.length !== periods.length) throw new Error("Report preview is unavailable");
        const pdfs: Blob[] = [];
        for (const sheet of sheets) pdfs.push(await generatePdfReport(sheet));
        const words = await Promise.all(
          periods.map((months) =>
            generateWordReport({
              details,
              cells,
              customLines,
              signature,
              signedAt,
              months,
            }),
          ),
        );
        const packets = await Promise.all(
          periods.map((months) =>
            generateSupportingPacket(files, details.periodMonths, multi ? months : undefined),
          ),
        );
        const name = (index: number, ext: string) => `report-${index + 1}.${ext}`;
        const pdf = multi
          ? await bundle.zipFiles(pdfs.map((blob, i) => ({ name: name(i, "pdf"), blob })))
          : pdfs[0]!;
        const word = multi
          ? await bundle.zipFiles(words.map((blob, i) => ({ name: name(i, "docx"), blob })))
          : words[0]!;
        const packet = multi
          ? await bundle.zipFiles(
              packets.map((blob, i) => ({ name: `supporting-documents-${i + 1}.pdf`, blob })),
            )
          : packets[0]!;
        if (!cancelled) setBlobs({ pdf, word, packet });
      } catch {
        if (!cancelled) setError(t("exportError"));
      } finally {
        if (!cancelled) setPreparing(false);
      }
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [cells, customLines, details, files, multi, periods, signature, signedAt, t]);

  const save = (kind: DownloadKind) => {
    const blob = blobs[kind];
    if (!blob) return;
    const filename = multi
      ? `yad-layachid-${kind === "pdf" ? "reports-pdf" : kind === "word" ? "reports-word" : "supporting-documents"}.zip`
      : kind === "pdf"
        ? "yad-layachid-report.pdf"
        : kind === "word"
          ? "yad-layachid-report.docx"
          : "yad-layachid-supporting-documents.pdf";
    void deliverFile(blob, filename);
  };

  const clear = () => {
    if (window.confirm(t("clearConfirm"))) resetAll();
  };

  const actions: { kind: DownloadKind; label: string; icon: typeof Download }[] = [
    { kind: "pdf", label: t("downloadPdf"), icon: Download },
    { kind: "word", label: t("downloadWord"), icon: FileText },
    { kind: "packet", label: t("downloadPacket"), icon: Files },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-success">
          <CheckCircle2
            className="size-10 text-success-foreground"
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </span>
        <h2 className="mt-5 font-heading text-3xl font-bold text-primary sm:text-4xl">
          {t("downloadTitle")}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl leading-7 text-muted-foreground">
          {t("downloadText")}
        </p>
      </div>
      <div className="mt-7 rounded-xl bg-secondary p-4 text-center text-sm text-secondary-foreground">
        {t(multi ? "packetRuleYear" : details.periodMonths === 2 ? "packetRule2" : "packetRule6")}
      </div>
      {/* A future payment step belongs here, before download, and stays hidden while payment mode is free. */}
      <div className="wizard-card mt-7 p-6 sm:p-10">
        <section className="mb-6 border-b border-border pb-6">
          <h3 className="flex items-center gap-2 font-heading text-xl font-bold text-primary">
            <FileSignature className="size-5" aria-hidden="true" />
            {t("signatureTitle")}
          </h3>
          <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">{t("signatureText")}</p>
          <SignaturePad value={signature} onChange={setSignature} />
        </section>
        <div className="flex items-start gap-3">
          <Checkbox
            id="downloadConfirmed"
            checked={downloadConfirmed}
            onCheckedChange={(checked) => setDownloadConfirmed(checked === true)}
          />
          <Label htmlFor="downloadConfirmed" className="cursor-pointer leading-7">
            {t("ack3")}
          </Label>
        </div>
        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-destructive/10 p-3 text-destructive">
            {error}
          </p>
        )}
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {actions.map((action) => (
            <Button
              key={action.kind}
              type="button"
              size="lg"
              className="h-auto min-h-16 rounded-xl px-4 py-3 text-base font-semibold whitespace-normal shadow-sm"
              disabled={!downloadConfirmed || preparing || !blobs[action.kind]}
              onClick={() => save(action.kind)}
            >
              {preparing ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <action.icon className="size-5" />
              )}
              <span>{action.label}</span>
            </Button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground" aria-live="polite">
          {preparing ? t("preparing") : error || t("ready")}
        </p>
        <ReminderBox />
        <div className="mt-6 flex items-start gap-3 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
          <FileSignature className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>{t("signatureReminder")}</p>
        </div>
      </div>
      <details open className="mt-7 rounded-2xl border border-border bg-desk p-4">
        <summary className="cursor-pointer font-medium text-primary">{t("review")}</summary>
        <div className="mt-4 max-h-[480px] overflow-auto">
          <div ref={sheetsRef} className="space-y-6">
            {periods.map((months) => (
              <ReportDocument key={months[0]} months={months} />
            ))}
          </div>
        </div>
      </details>
      <StepActions onBack={() => setCurrentStep(4)}>
        <Button
          type="button"
          variant="ghost"
          className="h-12 rounded-xl px-5 text-base text-destructive"
          onClick={clear}
        >
          <RotateCcw className="size-4" />
          {t("startNew")}
        </Button>
      </StepActions>
    </div>
  );
}
