import { Scale } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function BrandMark({
  inverse = false,
  compact = false,
}: {
  inverse?: boolean;
  compact?: boolean;
}) {
  const { brandName, tagline } = useI18n();
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-xl border",
          inverse
            ? "border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground"
            : "border-primary/15 bg-secondary text-primary",
        )}
      >
        <Scale className="size-6" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-heading text-2xl font-bold leading-none",
            inverse ? "text-primary-foreground" : "text-primary",
          )}
        >
          {brandName}
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 block text-xs",
              inverse ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
