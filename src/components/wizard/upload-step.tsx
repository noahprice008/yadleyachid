import { useRef, useState } from "react";
import { FileImage, FileText, Landmark, ReceiptText, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ACCEPTED_FILE_EXTENSIONS,
  ACCEPTED_FILE_TYPES,
  MAX_FILE_MB,
  MAX_FILES_PER_MONTH_RECOMMENDED,
} from "@/config/app";
import { useI18n } from "@/lib/i18n";
import { createDemoFiles } from "@/lib/mock";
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
  const [error, setError] = useState("");
  const [addingDemo, setAddingDemo] = useState(false);

  const acceptFiles = (incoming: File[]) => {
    const valid = incoming.filter((file) => {
      const extensionValid = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
      return (
        (ACCEPTED_FILE_TYPES.includes(file.type as (typeof ACCEPTED_FILE_TYPES)[number]) ||
          extensionValid) &&
        file.size <= MAX_FILE_MB * 1024 * 1024
      );
    });
    const rejected = incoming.length - valid.length;
    setError(
      rejected
        ? language === "he"
          ? `${rejected} קבצים לא נוספו. בדקו את סוג הקובץ ואת הגבלת 15MB.`
          : `${rejected} files were not added. Check the file type and 15MB limit.`
        : "",
    );
    if (valid.length) addFiles(valid);
  };

  const addDemo = async () => {
    setAddingDemo(true);
    try {
      addFiles(await createDemoFiles());
      setError("");
    } finally {
      setAddingDemo(false);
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
      <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-sm lg:sticky lg:top-6">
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
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={addingDemo}
              onClick={() => void addDemo()}
            >
              {t("addDemo")}
            </Button>
          </div>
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
            {MAX_FILES_PER_MONTH_RECOMMENDED} {t("recommended")}
          </span>
        </div>
        {files.length > 0 && files.length < details.periodMonths * 3 && (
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
