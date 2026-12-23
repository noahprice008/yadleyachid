import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, LockKeyhole, Mail } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { BrandMark } from "@/components/brand-mark";
import { LanguageMenu } from "@/components/language-menu";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { reportProblem } from "@/lib/api";

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/** The logo leads home and to the top; when already home it only scrolls, so the router does not restore the old position. */
function goHome(event: MouseEvent, pathname: string) {
  if (pathname === "/") event.preventDefault();
  scrollToTop();
}

export function AppLayout({ children }: { children: ReactNode }) {
  const { t, language } = useI18n();
  const { pathname } = useLocation();
  const inWizard = pathname === "/wizard";
  const showCta = !inWizard && pathname !== "/admin";
  const footerLink = "text-primary underline-offset-4 hover:underline";
  const [reporting, setReporting] = useState(false);
  /** Tells the visitor whether the report went out, and where to write if they want to add details. */
  const sendProblemReport = () => {
    setReporting(true);
    const toastId = toast.loading(t("reportSending"));
    reportProblem("user_report", "footer")
      .then(() =>
        toast.success(t("reportSent"), {
          id: toastId,
          description: `${t("reportSentHint")} ${BRAND.CONTACT_EMAIL}`,
        }),
      )
      .catch(() =>
        toast.error(t("reportFailed"), {
          id: toastId,
          description: `${t("reportFailedHint")} ${BRAND.CONTACT_EMAIL}`,
        }),
      )
      .finally(() => setReporting(false));
  };
  return (
    <div className="min-h-dvh bg-background font-body text-foreground">
      <a
        href="#main-content"
        className="fixed start-4 top-3 z-50 -translate-y-24 rounded-md bg-card px-4 py-2 text-primary shadow-lg focus:translate-y-0"
      >
        {t("skipContent")}
      </a>
      <div className="bg-secondary text-secondary-foreground">
        <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-xs leading-relaxed sm:items-center sm:px-6">
          <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary sm:mt-0" aria-hidden="true" />
          <p>{t("trustNotice")}</p>
        </div>
      </div>
      <header
        className={`${inWizard ? "" : "sticky top-0 z-40 "}border-b border-primary-foreground/10 bg-primary/92 text-primary-foreground shadow-md backdrop-blur-md`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link
            to="/"
            onClick={(event) => goHome(event, pathname)}
            aria-label={t("home")}
            className="w-fit max-w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
          >
            <BrandMark inverse />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <LanguageMenu />
            {showCta && (
              <Link
                to="/wizard"
                className="flex min-h-10 shrink-0 items-center rounded-full bg-primary-foreground px-4 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground sm:px-5"
              >
                <span className="sm:hidden">{t("startShort")}</span>
                <span className="hidden sm:inline">{t("startReport")}</span>
              </Link>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className="scroll-mt-20">
        {children}
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <Link
              to="/"
              onClick={(event) => goHome(event, pathname)}
              aria-label={t("home")}
              className="inline-block rounded-lg"
            >
              <BrandMark compact />
            </Link>
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                {t("contact")}:{" "}
                <a
                  dir="ltr"
                  className={`${footerLink} break-all`}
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
              <Link className={footerLink} to="/privacy">
                {t("privacy")}
              </Link>
              <Link className={footerLink} to="/terms">
                {t("terms")}
              </Link>
              <Link className={footerLink} to="/disclaimer">
                {t("disclaimer")}
              </Link>
              <button
                type="button"
                className={`${footerLink} disabled:opacity-60`}
                disabled={reporting}
                onClick={sendProblemReport}
              >
                {t("reportProblem")}
              </button>
              <Link className={footerLink} to="/admin">
                {t("admin")}
              </Link>
            </nav>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 text-xs text-muted-foreground sm:px-6">
            <p className="min-w-0">
              © {new Date().getFullYear()} {BRAND.nameHe} · {t("builtBy")}{" "}
              <a
                href="https://elevex.digital"
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-semibold tracking-wide text-primary underline-offset-4 hover:underline"
              >
                ELEVEX
              </a>
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 font-medium text-primary transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
              {t("backToTop")}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
