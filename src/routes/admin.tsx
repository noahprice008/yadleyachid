import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminLogin } from "@/components/admin/admin-login";
import { BRAND } from "@/config/brand";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      ...pageMeta(`ניהול | ${BRAND.nameHe}`, "לוח ניהול: מדדים, הכנסות ושימוש במודל."),
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  // Held in memory only: leaving or refreshing the page signs out.
  const [signedIn, setSignedIn] = useState(false);
  return signedIn ? (
    <AdminDashboard onSignOut={() => setSignedIn(false)} />
  ) : (
    <AdminLogin onSuccess={() => setSignedIn(true)} />
  );
}
