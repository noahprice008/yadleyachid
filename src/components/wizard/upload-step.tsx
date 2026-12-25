import { useRef, useState } from "react";
import {
  Camera,
  FileImage,
  FileText,
  ImagePlus,
  Info,
  Landmark,
  LoaderCircle,
  ReceiptText,
  Smartphone,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ACCEPTED_FILE_EXTENSIONS,
  ACCEPTED_FILE_TYPES,
  MAX_FILE_MB,
  MAX_FILES,
  MAX_TOTAL_MB,
} from "@/config/app";
import { useTouchDevice } from "@/hooks/use-touch-device";
import { NextButton, StepActions } from "@/components/wizard/step-actions";
import { useI18n } from "@/lib/i18n";
import { prepareCapturedImage } from "@/lib/image";
import { getTotalMonths } from "@/lib/report";
import { useReport } from "@/lib/report-context";

function formatSize(bytes: number): string {
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

export function UploadStep() {
  const { t, language } = useI18n();
  const { details, files, addFiles, removeFile, setCurrentStep } = useReport();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const screenshotRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const touchDevice = useTouchDevice();

  const acceptFiles = (incoming: File[]) => {
    const he = language === "he";
    const valid = incoming.filter((file) => {
      const extensionValid = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
      return (
        (ACCEPTED_FILE_TYPES.includes(file.type as (typeof ACCEPTED_FILE_TYPES)[number]) ||
          extensionValid) &&
        file.size <= MAX_FILE_MB * 1024 * 1024
      );
    });
    const messages: string[] = [];
    const rejected = incoming.length - valid.length;
    if (rejected)
      messages.push(
        he
          ? `${rejected} קבצים לא נוספו. בדקו את סוג הקובץ ואת הגבלת ${MAX_FILE_MB}MB.`
          : `${rejected} files were not added. Check the file type and ${MAX_FILE_MB}MB limit.`,
      );
    const room = Math.max(0, MAX_FILES - files.length);
    let accepted = valid.slice(0, room);
    if (valid.length > accepted.length)
      messages.push(
        he
          ? `ניתן להעלות עד ${MAX_FILES} קבצים. ${valid.length - accepted.length} קבצים לא נוספו.`
          : `You can upload up to ${MAX_FILES} files. ${valid.length - accepted.length} files were not added.`,
      );
    const usedBytes = files.reduce((sum, document) => sum + document.file.size, 0);
    let running = usedBytes;
    const withinSize = accepted.filter((file) => {
      if (running + file.size > MAX_TOTAL_MB * 1024 * 1024) return false;
      running += file.size;
      return true;
    });
    if (withinSize.length < accepted.length) {
      messages.push(
        he
          ? `הגעתם לגודל הכולל המרבי (${MAX_TOTAL_MB}MB). ${accepted.length - withinSize.length} קבצים לא נוספו.`
          : `Total size limit reached (${MAX_TOTAL_MB}MB). ${accepted.length - withinSize.length} files were not added.`,
      );
      accepted = withinSize;
    }
    setError(messages.join(" "));
    if (accepted.length) addFiles(accepted);
  };

  const acceptCaptured = async (incoming: File[], label: string) => {
    if (!incoming.length) return;
    setPreparing(true);
    try {
      acceptFiles(await Promise.all(incoming.map((file) => prepareCapturedImage(file, label))));
    } finally {
      setPreparing(false);
    }
  };

  const groups = [
    { icon: Landmark, title: t("incomeDocs"), text: t("incomeDocsList") },
    { icon: FileText, title: t("housingDocs"), text: t("housingDocsList") },
    { icon: ReceiptText, title: t("billsDocs"), text: t("billsDocsList") },
    { icon: FileImage, title: t("otherDocs"), text: t("otherDocsList") },
  ];

  return (
    <div className="grid gap-7 lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="wizard-card h-fit p-6 sm:p-7 lg:sticky lg:top-6">
        <h2 className="font-heading text-2xl font-bold text-primary">{t("whatUpload")}</h2>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{t("whatUploadText")}</p>
        <div className="mt-5 rounded-xl border border-primary/20 bg-secondary p-4">
          <Badge className="bg-primary text-primary-foreground">{t("requiredDocs")}</Badge>
          <ul className="mt-3 space-y-2 text-sm leading-6">
            <li>{t("requiredBank")}</li>
            <li>{t("requiredCredit")}</li>
          </ul>
        </div>
        <div className="mt-5 space-y-5">
          {groups.map((group) => (
            <section key={group.title} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary">
                <group.icon className="size-5 text-primary" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-primary">{group.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{group.text}</p>
              </div>
            </section>
          ))}
        </div>
      </aside>

      <section>
        <Alert className="mb-5 rounded-2xl border-primary/20 bg-secondary text-primary">
          <Info className="size-5" aria-hidden="true" />
          <AlertTitle>{t("uploadPatienceTitle")}</AlertTitle>
          <AlertDescription className="text-primary/80">{t("uploadPatienceText")}</AlertDescription>
        </Alert>
        <div
          className={`rounded-3xl border-2 border-dashed p-7 text-center transition-colors sm:p-12 ${dragging ? "border-primary bg-secondary" : "border-primary/30 bg-card hover:border-primary/50"}`}
          style={{ boxShadow: "var(--shadow-card)" }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            acceptFiles(Array.from(event.dataTransfer.files));
          }}
        >
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-secondary">
            <UploadCloud className="size-10 text-primary" strokeWidth={1.4} aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-bold text-primary sm:text-3xl">
            {t("dropFiles")}
          </h2>
          <p className="mt-2 text-muted-foreground">{t("or")}</p>
          <input
            ref={inputRef}
            className="sr-only"
            type="file"
            multiple
            accept={ACCEPTED_FILE_EXTENSIONS}
            onChange={(event) => {
              acceptFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
            aria-label={t("chooseFiles")}
          />
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              className="h-12 rounded-xl px-8 text-base font-semibold shadow-sm"
              onClick={() => inputRef.current?.click()}
            >
              {t("chooseFiles")}
            </Button>
            {touchDevice && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 rounded-xl bg-card px-5 text-base"
                  disabled={preparing}
                  onClick={() => cameraRef.current?.click()}
                >
                  <Camera className="size-5" aria-hidden="true" />
                  {t("takePhoto")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 rounded-xl bg-card px-5 text-base"
                  disabled={preparing}
                  onClick={() => screenshotRef.current?.click()}
                >
                  <ImagePlus className="size-5" aria-hidden="true" />
                  {t("addScreenshot")}
                </Button>
              </>
            )}
          </div>
          {touchDevice && (
            <>
              <input
                ref={cameraRef}
                className="sr-only"
                type="file"
                accept="image/*"
                capture="environment"
                tabIndex={-1}
                aria-hidden="true"
                data-testid="camera-input"
                onChange={(event) => {
                  void acceptCaptured(Array.from(event.target.files ?? []), "photo");
                  event.target.value = "";
                }}
              />
              <input
                ref={screenshotRef}
                className="sr-only"
                type="file"
                accept="image/*"
                multiple
                tabIndex={-1}
                aria-hidden="true"
                data-testid="screenshot-input"
                onChange={(event) => {
                  void acceptCaptured(Array.from(event.target.files ?? []), "screenshot");
                  event.target.value = "";
                }}
              />
            </>
          )}
          {preparing ? (
            <p
              role="status"
              className="mt-4 flex items-center justify-center gap-2 text-sm text-primary"
            >
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              {t("preparingImage")}
            </p>
          ) : (
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Smartphone className="size-4 shrink-0" aria-hidden="true" />
              {touchDevice ? t("captureHint") : t("captureMobileOnly")}
            </p>
          )}
          <p className="mt-4 text-xs leading-5 text-muted-foreground">{t("fileRules")}</p>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <h3 className="font-semibold text-primary">
            <span className="tabular-nums">{files.length}</span> {t("filesUploaded")}
          </h3>
          <span className="text-xs text-muted-foreground">
            {files.length}/{MAX_FILES} {t("recommended")}
          </span>
        </div>
        {files.length > 0 && files.length < getTotalMonths(details) * 3 && (
          <p className="mt-3 rounded-lg bg-warning p-3 text-sm leading-6 text-warning-foreground">
            {t("fewFiles")}
          </p>
        )}
        <ul className="mt-4 space-y-3" aria-live="polite">
          {files.map((document) => (
            <li
              key={document.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs"
            >
              {document.file.type === "application/pdf" ? (
                <span className="grid size-11 place-items-center rounded-xl bg-secondary">
                  <FileText className="size-5 text-primary" aria-hidden="true" />
                </span>
              ) : (
                <span className="grid size-11 place-items-center rounded-xl bg-secondary">
                  <FileImage className="size-5 text-primary" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium" title={document.file.name}>
                  {document.file.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatSize(document.file.size)} · {document.file.type || "PDF"} ·{" "}
                  {t(document.status)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11 text-destructive"
                onClick={() => removeFile(document.id)}
                aria-label={`${t("removeFile")}: ${document.file.name}`}
              >
                <Trash2 className="size-5" />
              </Button>
            </li>
          ))}
        </ul>
        {files.length === 0 && (
          <p className="mt-5 text-center text-sm text-muted-foreground">{t("noFiles")}</p>
        )}
        <StepActions onBack={() => setCurrentStep(1)}>
          <NextButton disabled={!files.length} onClick={() => setCurrentStep(3)} />
        </StepActions>
      </section>
    </div>
  );
}
