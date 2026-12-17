import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import he from "@/locales/he.json";
import en from "@/locales/en.json";
import { BRAND } from "@/config/brand";
import type { Language } from "@/lib/types";

const dictionaries: Record<Language, Record<string, string>> = { he, en };

interface I18nValue {
  language: Language;
  direction: "rtl" | "ltr";
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
  brandName: string;
  tagline: string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("he");
  const direction = language === "he" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [direction, language]);

  const value = useMemo<I18nValue>(
    () => ({
      language,
      direction,
      setLanguage,
      t: (key: string) => dictionaries[language][key] ?? dictionaries.he[key] ?? key,
      brandName: language === "he" ? BRAND.nameHe : BRAND.nameEn,
      tagline: language === "he" ? BRAND.taglineHe : BRAND.taglineEn,
    }),
    [direction, language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return context;
}
