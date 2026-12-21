import { Check, ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import type { Language } from "@/lib/types";

const LANGUAGES: { code: string; label: string; short: string; enabled: boolean }[] = [
  { code: "he", label: "עברית", short: "עב", enabled: true },
  { code: "en", label: "English", short: "EN", enabled: true },
  { code: "ar", label: "العربية", short: "ع", enabled: false },
  { code: "ru", label: "Русский", short: "RU", enabled: false },
  { code: "fr", label: "Français", short: "FR", enabled: false },
];

export function LanguageMenu() {
  const { t, language, direction, setLanguage } = useI18n();
  const current = LANGUAGES.find((item) => item.code === language);
  return (
    <DropdownMenu dir={direction}>
      <DropdownMenuTrigger
        aria-label={`${t("language")}: ${current?.label ?? ""}`}
        className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-primary-foreground/25 px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground data-[state=open]:bg-primary-foreground/15"
      >
        <Globe className="size-4" aria-hidden="true" />
        <span className="sm:hidden">{current?.short}</span>
        <span className="hidden sm:inline">{current?.label}</span>
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {LANGUAGES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            disabled={!item.enabled}
            onSelect={() => setLanguage(item.code as Language)}
            className="flex min-h-10 items-center justify-between gap-4"
          >
            <span>{item.label}</span>
            {item.enabled ? (
              item.code === language && <Check className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <span className="text-[11px] text-muted-foreground">{t("comingSoon")}</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
