import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/config/brand";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: pageMeta(
      `מדיניות פרטיות | ${BRAND.nameHe}`,
      `מדיניות הפרטיות של ${BRAND.nameHe}: עיבוד מסמכים, אי שמירת מידע ואחריות המשתמש.`,
    ),
  }),
  component: () => <LegalPage kind="privacy" />,
});
