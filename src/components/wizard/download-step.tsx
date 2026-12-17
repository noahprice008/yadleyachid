import { useEffect, useRef, useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { deliverFile } from "@/lib/download";
import { useI18n } from "@/lib/i18n";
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
    downloadConfirmed,
    setDownloadConfirmed,
    setCurrentStep,
    resetAll,
  } = useReport();
  const paperRef = useRef<HTMLDivElement>(null);
  const [blobs, setBlobs] = useState<BlobState>({ pdf: null, word: null, packet: null });
  const [preparing, setPreparing] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      setPreparing(true);
      setError("");
      try {
        const [{ generatePdfReport }, { generateWordReport }, { generateSupportingPacket }] =
          await Promise.all([
            import("@/lib/export-pdf"),
            import("@/lib/export-word"),
            import("@/lib/export-packet"),
          ]);
        if (!paperRef.current) throw new Error("Report preview is unavailable");
        const [pdf, word, packet] = await Promise.all([
          generatePdfReport(paperRef.current),
          generateWordReport({ details, cells, customLines }),
          generateSupportingPacket(files, details.periodMonths),
        ]);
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
  }, [cells, customLines, details, files, t]);

  const save = (kind: DownloadKind) => {
    const blob = blobs[kind];
    if (!blob) return;
    const filename =
      kind === "pdf"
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
        <CheckCircle2
          className="mx-auto size-14 text-success-foreground"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <h2 className="mt-4 font-heading text-4xl font-bold text-primary">{t("downloadTitle")}</h2>
        <p className="mx-auto mt-3 max-w-2xl leading-7 text-muted-foreground">
          {t("downloadText")}
        </p>
      </div>
      <div className="mt-7 rounded-xl bg-secondary p-4 text-center text-sm text-secondary-foreground">
        {t(details.periodMonths === 2 ? "packetRule2" : "packetRule6")}
      </div>
      {/* A future payment step belongs here, before download, and stays hidden while payment mode is free. */}
      <div className="mt-7 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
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
              className="h-auto min-h-16 whitespace-normal px-4 py-3"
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
        <div className="mt-6 flex items-start gap-3 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
          <FileSignature className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>{t("signatureReminder")}</p>
        </div>
      </div>
      <details open className="mt-7 rounded-xl border border-border bg-desk p-4">
        <summary className="cursor-pointer font-medium text-primary">{t("review")}</summary>
        <div className="mt-4 max-h-[480px] overflow-auto">
          <ReportDocument ref={paperRef} />
        </div>
      </details>
      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Button type="button" variant="outline" onClick={() => setCurrentStep(4)}>
          {t("back")}
        </Button>
        <Button type="button" variant="ghost" className="text-destructive" onClick={clear}>
          <RotateCcw className="size-4" />
          {t("startNew")}
        </Button>
      </div>
    </div>
  );
}
