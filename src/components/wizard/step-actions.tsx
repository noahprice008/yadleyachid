import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** The bar that closes every wizard step; it stays within reach at the bottom of the screen. */
export function StepActions({
  onBack,
  backDisabled = false,
  children,
}: {
  onBack?: () => void;
  backDisabled?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="sticky bottom-3 z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur-md">
      {onBack ? (
        <Button
          type="button"
          variant="ghost"
          className="h-12 rounded-xl px-5 text-base"
          disabled={backDisabled}
          onClick={onBack}
        >
          <ArrowRight className="size-4 ltr:rotate-180" aria-hidden="true" />
          {t("back")}
        </Button>
      ) : (
        <span />
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}

export function NextButton({
  type = "button",
  disabled = false,
  onClick,
}: {
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="h-12 rounded-xl px-8 text-base font-semibold shadow-sm"
    >
      {t("continue")}
      <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
    </Button>
  );
}
