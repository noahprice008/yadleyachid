import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/config/brand";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: pageMeta(
      `הצהרת אחריות | ${BRAND.nameHe}`,
      `הצהרת האחריות של ${BRAND.nameHe}: כלי אוטומטי, בדיקת נתונים ואין ייעוץ משפטי.`,
    ),
  }),
  component: () => <LegalPage kind="disclaimer" />,
});
