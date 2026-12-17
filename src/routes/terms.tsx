import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { BRAND } from "@/config/brand";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: pageMeta(
      `תנאי שימוש | ${BRAND.nameHe}`,
      `תנאי השימוש בכלי ${BRAND.nameHe} להפקת דו״ח הכנסות והוצאות.`,
    ),
  }),
  component: () => <LegalPage kind="terms" />,
});
