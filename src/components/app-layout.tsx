import { Link } from "@tanstack/react-router";
import { LockKeyhole, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { reportProblem } from "@/lib/api";
import { cn } from "@/lib/utils";

const languages = [
  { code: "he", label: "עברית", enabled: true },
  { code: "en", label: "English", enabled: true },
  { code: "ar", label: "العربية", enabled: false },
  { code: "ru", label: "Русский", enabled: false },
  { code: "fr", label: "Français", enabled: false },
] as const;

export function AppLayout({ children }: { children: ReactNode }) {
  const { t, language, setLanguage } = useI18n();
  return (
    <div className="min-h-dvh bg-background font-body text-foreground">
      <a
        href="#main-content"
        className="fixed inset-inline-start-4 top-3 z-50 -translate-y-24 rounded-md bg-card px-4 py-2 text-primary shadow-lg focus:translate-y-0"
      >
        {t("skipContent")}
      </a>
      <div className="bg-secondary text-secondary-foreground">
        <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs leading-relaxed sm:items-center sm:px-6">
          <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary sm:mt-0" aria-hidden="true" />
          <p>{t("trustNotice")}</p>
        </div>
      </div>
      <header className="bg-primary text-primary-foreground shadow-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Link
            to="/"
            aria-label={t("home")}
            className="w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
          >
            <BrandMark inverse />
          </Link>
          <nav
            aria-label={language === "he" ? "בחירת שפה" : "Language selection"}
            className="flex flex-wrap items-center gap-1.5"
          >
            {languages.map((item) =>
              item.enabled ? (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  aria-pressed={language === item.code}
                  className={cn(
                    "min-h-10 rounded-full px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground",
                    language === item.code
                      ? "bg-primary-foreground font-semibold text-primary"
                      : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                  )}
                >
                  {item.label}
                </button>
              ) : (
                <span
                  key={item.code}
                  className="flex min-h-10 items-center gap-1.5 rounded-full px-2.5 text-sm text-primary-foreground/40"
                  aria-disabled="true"
                >
                  {item.label}
                  <Badge
                    variant="outline"
                    className="border-primary-foreground/20 px-1.5 text-[10px] font-normal text-primary-foreground/50"
                  >
                    {t("comingSoon")}
                  </Badge>
                </span>
              ),
            )}
          </nav>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <BrandMark compact />
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4" aria-hidden="true" />
              <span>
                {t("contact")}:{" "}
                <a
                  dir="ltr"
                  className="text-primary underline-offset-4 hover:underline"
                  href={`mailto:${BRAND.CONTACT_EMAIL}`}
                >
                  {BRAND.CONTACT_EMAIL}
                </a>
              </span>
            </div>
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <Badge className="bg-secondary text-secondary-foreground">{t("freeTesting")}</Badge>
            <nav
              className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
              aria-label={language === "he" ? "קישורים משפטיים" : "Legal links"}
            >
              <Link className="text-primary underline-offset-4 hover:underline" to="/privacy">
                {t("privacy")}
              </Link>
              <Link className="text-primary underline-offset-4 hover:underline" to="/terms">
                {t("terms")}
              </Link>
              <Link className="text-primary underline-offset-4 hover:underline" to="/disclaimer">
                {t("disclaimer")}
              </Link>
              <a
                className="text-primary underline-offset-4 hover:underline"
                href={`mailto:${BRAND.CONTACT_EMAIL}?subject=${encodeURIComponent(t("reportProblem"))}`}
                onClick={() => {
                  void reportProblem("user_report", "footer").catch(() => undefined);
                }}
              >
                {t("reportProblem")}
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
