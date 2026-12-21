import { useRef, useState } from "react";
import {
  Camera,
  FileImage,
  FileText,
  ImagePlus,
  Landmark,
  LoaderCircle,
  ReceiptText,
  Smartphone,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ACCEPTED_FILE_EXTENSIONS,
  ACCEPTED_FILE_TYPES,
  MAX_FILE_MB,
  MAX_FILES,
  MAX_TOTAL_MB,
} from "@/config/app";
import { useTouchDevice } from "@/hooks/use-touch-device";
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
      <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="font-heading text-3xl font-bold text-primary">{t("whatUpload")}</h2>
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
              <group.icon className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-primary">{group.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{group.text}</p>
              </div>
            </section>
          ))}
        </div>
      </aside>

      <section>
        <div
          className="rounded-2xl border-2 border-dashed border-primary/35 bg-secondary/40 p-7 text-center sm:p-10"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            acceptFiles(Array.from(event.dataTransfer.files));
          }}
        >
          <UploadCloud
            className="mx-auto size-14 text-primary"
            strokeWidth={1.3}
            aria-hidden="true"
          />
          <h2 className="mt-4 font-heading text-3xl font-bold text-primary">{t("dropFiles")}</h2>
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
            <Button type="button" size="lg" onClick={() => inputRef.current?.click()}>
              {t("chooseFiles")}
            </Button>
            {touchDevice && (
              <>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  className="bg-card"
                  disabled={preparing}
                  onClick={() => cameraRef.current?.click()}
                >
                  <Camera className="size-5" aria-hidden="true" />
                  {t("takePhoto")}
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  className="bg-card"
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
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              {document.file.type === "application/pdf" ? (
                <FileText className="size-7 text-primary" aria-hidden="true" />
              ) : (
                <FileImage className="size-7 text-primary" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium" title={document.file.name}>
                  {document.file.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatSize(document.file.size)} · {document.file.type || "PDF"}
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
        <div className="mt-7 flex justify-between">
          <Button type="button" variant="outline" onClick={() => setCurrentStep(1)}>
            {t("back")}
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={!files.length}
            onClick={() => setCurrentStep(3)}
          >
            {t("continue")}
          </Button>
        </div>
      </section>
    </div>
  );
}
