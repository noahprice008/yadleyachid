import logo from "@/assets/dochkal-logo.asset.json";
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
          "grid size-12 shrink-0 place-items-center rounded-xl bg-card p-1.5",
          inverse ? "shadow-sm" : "border border-border",
        )}
      >
        <img src={logo.url} alt="" width={256} height={256} className="size-full object-contain" />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-body text-3xl font-bold leading-none tracking-tight",
            inverse ? "text-primary-foreground" : "text-primary",
          )}
        >
          <span dir="rtl">{brandName}</span>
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
