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
          "grid shrink-0 place-items-center rounded-xl bg-card p-1.5",
          inverse ? "size-10 sm:size-11" : "size-12",
          inverse ? "shadow-sm" : "border border-border",
        )}
      >
        <img
          src="/logo-placeholder.svg"
          alt=""
          width={256}
          height={256}
          className="size-full object-contain"
        />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-body font-bold leading-none tracking-tight",
            inverse ? "text-2xl sm:text-[1.7rem]" : "text-3xl",
            inverse ? "text-primary-foreground" : "text-primary",
          )}
        >
          <span dir="rtl">{brandName}</span>
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-xs",
              inverse ? "hidden sm:block" : "block",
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
