import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileCheck2,
  Files,
  LockKeyhole,
  PencilLine,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({ meta: pageMeta(`${BRAND.nameHe} | דו״ח הכנסות והוצאות`, BRAND.descriptionHe) }),
  component: Index,
});

function Index() {
  const { t, language, brandName } = useI18n();
  const Arrow = language === "he" ? ArrowLeft : ArrowRight;
  const steps = [
    { icon: PencilLine, title: t("stepDetails"), text: t("stepDetailsText") },
    { icon: UploadCloud, title: t("stepUpload"), text: t("stepUploadText") },
    { icon: FileCheck2, title: t("stepReview"), text: t("stepReviewText") },
  ];
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-card">
        <div
          className="pointer-events-none absolute inset-inline-end-0 top-0 h-full w-1/3 bg-secondary/50"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:py-24">
          <div className="max-w-2xl">
            <Badge
              variant="outline"
              className="border-primary/20 bg-secondary px-3 py-1.5 text-secondary-foreground"
            >
              {t("heroEyebrow")}
            </Badge>
            <h1 className="mt-6 font-heading text-4xl font-bold leading-[1.16] tracking-tight text-primary sm:text-5xl lg:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">{t("heroText")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="min-h-12 gap-2 px-7 text-base">
                <Link to="/wizard">
                  {t("startReport")}
                  <Arrow className="size-5" aria-hidden="true" />
                </Link>
              </Button>
              <Badge className="bg-success px-3 py-1.5 text-success-foreground">
                {t("freeTesting")}
              </Badge>
            </div>
            <ul className="mt-8 grid gap-3 text-sm text-foreground sm:grid-cols-3">
              {[t("heroPoint1"), t("heroPoint2"), t("heroPoint3")].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            <div
              className="absolute -inset-4 rounded-3xl border border-primary/10"
              aria-hidden="true"
            />
            <div
              className="relative rounded-2xl border border-border bg-paper p-6 shadow-xl sm:p-8"
              dir="rtl"
            >
              <div className="flex items-center justify-between border-b border-primary/15 pb-5">
                <div>
                  <p className="text-xs text-muted-foreground">{t("sampleLabel")}</p>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-primary">
                    {t("sampleTitle")}
                  </h2>
                </div>
                <Files className="size-9 text-primary/50" strokeWidth={1.4} aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{t("samplePeriod")}</p>
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-secondary p-4">
                  <span className="text-sm">{t("sampleIncome")}</span>
                  <strong className="text-lg tabular-nums">₪20,500</strong>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                  <span className="text-sm">{t("sampleExpense")}</span>
                  <strong className="text-lg tabular-nums">₪15,340</strong>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-border pt-5 text-sm text-success-foreground">
                <FileCheck2 className="size-5" aria-hidden="true" />
                <span>{t("sampleReady")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20"
        aria-labelledby="how-title"
      >
        <div className="text-center">
          <h2 id="how-title" className="font-heading text-3xl font-bold text-primary sm:text-4xl">
            {t("howTitle")}
          </h2>
          <p className="mt-3 text-muted-foreground">{t("howText")}</p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-border bg-card p-7 shadow-sm"
            >
              <span
                className="absolute inset-inline-end-5 top-4 font-heading text-5xl font-bold text-secondary"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <step.icon className="size-8 text-primary" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-6 font-heading text-2xl font-bold text-primary">{step.title}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-secondary/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2">
          <div className="flex gap-4">
            <ShieldCheck
              className="size-9 shrink-0 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("privacyTitle")}</h2>
              <p className="mt-2 leading-7 text-secondary-foreground">{t("privacyText")}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <LockKeyhole
              className="size-9 shrink-0 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-heading text-2xl font-bold text-primary">{t("disclaimer")}</h2>
              <p className="mt-2 leading-7 text-secondary-foreground">{t("disclaimerShort")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h2 className="font-heading text-3xl font-bold text-primary sm:text-4xl">
          {t("landingCtaTitle")}
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">{t("landingCtaText")}</p>
        <Button asChild size="lg" className="mt-7 min-h-12 gap-2 px-8 text-base">
          <Link to="/wizard" aria-label={`${t("startReport")} — ${brandName}`}>
            {t("startReport")}
            <Arrow className="size-5" aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </>
  );
}
