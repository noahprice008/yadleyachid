import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import appCss from "../styles.css?url";
import { AppLayout } from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { ReportProvider } from "@/lib/report-context";
import { BRAND } from "@/config/brand";

function NotFoundComponent() {
  const { t } = useI18n();
  return (
    <section className="grid min-h-[60vh] place-items-center px-4 py-20 text-center">
      <div className="max-w-lg">
        <p className="font-heading text-8xl font-bold text-secondary">404</p>
        <h1 className="mt-4 font-heading text-4xl font-bold text-primary">{t("notFoundTitle")}</h1>
        <p className="mt-3 text-muted-foreground">{t("notFoundText")}</p>
        <Button asChild className="mt-7">
          <Link to="/">{t("home")}</Link>
        </Button>
      </div>
    </section>
  );
}

function ErrorComponent({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 text-center">
      <div className="max-w-md">
        <h1 className="font-heading text-3xl font-bold text-primary">
          העמוד לא נטען / This page didn’t load
        </h1>
        <p className="mt-3 text-muted-foreground">
          אירעה תקלה. אפשר לנסות שוב או לחזור לעמוד הראשי.
          <br />
          Something went wrong. Try again or return home.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            ניסיון נוסף / Try again
          </Button>
          <Button variant="outline" asChild>
            <a href="/">{BRAND.nameHe} / Home</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${BRAND.nameHe} | ${BRAND.nameEn}` },
      { name: "description", content: BRAND.descriptionHe },
      { property: "og:title", content: `${BRAND.nameHe} | ${BRAND.nameEn}` },
      { property: "og:description", content: BRAND.descriptionHe },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ReportProvider>
          <AppLayout>
            <Outlet />
          </AppLayout>
          <Toaster position="bottom-center" richColors />
        </ReportProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
