import { useState } from "react";
import { BellRing, CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IS_MOCK, scheduleReminder } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useReport } from "@/lib/report-context";

type Stage = "form" | "confirm" | "saving" | "done";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Optional, opt-in reminder for the next report. The email only ever goes to the reminder endpoint. */
export function ReminderBox() {
  const { t } = useI18n();
  const { details } = useReport();
  const [enabled, setEnabled] = useState(Boolean(details.reminderEmail));
  const [months, setMonths] = useState<2 | 6>(2);
  const [email, setEmail] = useState(details.reminderEmail.trim());
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState("");

  const review = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError(t("reminderEmailInvalid"));
      return;
    }
    setError("");
    setStage("confirm");
  };

  const save = async () => {
    setStage("saving");
    try {
      await scheduleReminder(email.trim(), months);
      setStage("done");
    } catch {
      setError(t("reminderError"));
      setStage("form");
    }
  };

  return (
    <section className="mt-6 border-t border-border pt-5">
      <div className="flex items-start gap-3">
        <Checkbox
          id="reminderEnabled"
          checked={enabled}
          onCheckedChange={(checked) => {
            setEnabled(checked === true);
            if (checked !== true) {
              setStage("form");
              setError("");
            }
          }}
        />
        <Label htmlFor="reminderEnabled" className="cursor-pointer leading-7">
          <BellRing className="me-2 inline size-4 text-primary" aria-hidden="true" />
          {t("reminderOptIn")}
        </Label>
      </div>
      {enabled && stage === "done" && (
        <p
          className="mt-3 flex items-start gap-2 rounded-lg bg-success p-3 text-sm text-success-foreground"
          role="status"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {t("reminderDone")} <span dir="ltr">{email.trim()}</span> · {months}{" "}
            {t("reminderMonthsUnit")}
            {IS_MOCK && <span className="block font-medium">{t("reminderDemo")}</span>}
          </span>
        </p>
      )}
      {enabled && stage !== "done" && (
        <div className="mt-3 space-y-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="radiogroup"
            aria-label={t("reminderWhen")}
          >
            {([2, 6] as const).map((value) => (
              <label
                key={value}
                className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm ${months === value ? "border-primary bg-secondary text-primary" : "bg-background"}`}
              >
                <input
                  type="radio"
                  name="reminderMonths"
                  className="size-4 accent-primary"
                  checked={months === value}
                  disabled={stage !== "form"}
                  onChange={() => setMonths(value)}
                />
                {t(value === 2 ? "reminder2" : "reminder6")}
              </label>
            ))}
          </div>
          {stage === "form" && (
            <div className="flex flex-wrap items-start gap-2">
              <Input
                type="email"
                dir="ltr"
                autoComplete="email"
                aria-label={t("reminderEmail")}
                placeholder={t("reminderEmail")}
                className="max-w-xs"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Button type="button" variant="outline" onClick={review}>
                {t("reminderSet")}
              </Button>
            </div>
          )}
          {stage !== "form" && (
            <div className="rounded-lg border border-primary/30 bg-secondary p-3 text-sm leading-6">
              <p>
                {t("reminderConfirmQuestion")} <strong dir="ltr">{email.trim()}</strong> · {months}{" "}
                {t("reminderMonthsUnit")}
              </p>
              <div className="mt-2 flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={stage === "saving"}
                  onClick={() => void save()}
                >
                  {stage === "saving" && <LoaderCircle className="size-4 animate-spin" />}
                  {t("reminderYes")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={stage === "saving"}
                  onClick={() => setStage("form")}
                >
                  {t("reminderEdit")}
                </Button>
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <p className="text-xs leading-5 text-muted-foreground">{t("reminderPrivacy")}</p>
        </div>
      )}
    </section>
  );
}
