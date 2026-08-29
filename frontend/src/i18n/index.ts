import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enCommon from "../locales/en/common.json";
import enAuth from "../locales/en/auth.json";
import enSettings from "../locales/en/settings.json";
import enChat from "../locales/en/chat.json";
import enDocuments from "../locales/en/documents.json";
import enProjects from "../locales/en/projects.json";
import enWorkflows from "../locales/en/workflows.json";
import enTabular from "../locales/en/tabular.json";

import frCommon from "../locales/fr/common.json";
import frAuth from "../locales/fr/auth.json";
import frSettings from "../locales/fr/settings.json";
import frChat from "../locales/fr/chat.json";
import frDocuments from "../locales/fr/documents.json";
import frProjects from "../locales/fr/projects.json";
import frWorkflows from "../locales/fr/workflows.json";
import frTabular from "../locales/fr/tabular.json";

export const defaultNS = "common";

export const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    settings: enSettings,
    chat: enChat,
    documents: enDocuments,
    projects: enProjects,
    workflows: enWorkflows,
    tabular: enTabular,
  },
  fr: {
    common: frCommon,
    auth: frAuth,
    settings: frSettings,
    chat: frChat,
    documents: frDocuments,
    projects: frProjects,
    workflows: frWorkflows,
    tabular: frTabular,
  },
} as const;

export const SUPPORTED_LOCALES = ["en", "fr"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_COOKIE_KEY = "mike_locale";
export const LOCALE_STORAGE_KEY = "mike_locale";

export function getInitialLocale(): SupportedLocale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && (SUPPORTED_LOCALES as readonly string[]).includes(saved)) {
      return saved as SupportedLocale;
    }
    const cookieMatch = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${LOCALE_COOKIE_KEY}=`));
    if (cookieMatch) {
      const val = cookieMatch.split("=")[1];
      if (val && (SUPPORTED_LOCALES as readonly string[]).includes(val)) {
        return val as SupportedLocale;
      }
    }
    const navLang = navigator.language.slice(0, 2).toLowerCase();
    if ((SUPPORTED_LOCALES as readonly string[]).includes(navLang)) {
      return navLang as SupportedLocale;
    }
  } catch {
    // Ignore storage/cookie access errors
  }
  return "en";
}

if (!i18n.isInitialized) {
  void i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: getInitialLocale(),
      fallbackLng: "en",
      defaultNS,
      interpolation: {
        escapeValue: false, // React already escapes values
      },
      react: {
        useSuspense: false,
      },
    });
}

export function changeLanguage(locale: SupportedLocale) {
  if (!(SUPPORTED_LOCALES as readonly string[]).includes(locale)) return;
  void i18n.changeLanguage(locale);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
      document.cookie = `${LOCALE_COOKIE_KEY}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = locale;
    } catch {
      // Ignore storage/cookie access errors
    }
  }
}

export default i18n;
