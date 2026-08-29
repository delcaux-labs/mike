import { describe, expect, it, beforeEach } from "vitest";
import i18n, {
    changeLanguage,
    getInitialLocale,
    resources,
    SUPPORTED_LOCALES,
    LOCALE_STORAGE_KEY,
    LOCALE_COOKIE_KEY,
} from "./index";

describe("i18n internationalization subsystem", () => {
    beforeEach(() => {
        localStorage.clear();
        document.cookie = `${LOCALE_COOKIE_KEY}=; max-age=0`;
        document.documentElement.lang = "en";
        changeLanguage("en");
    });

    it("supports en and fr locales", () => {
        expect(SUPPORTED_LOCALES).toContain("en");
        expect(SUPPORTED_LOCALES).toContain("fr");
        expect(resources.en).toBeDefined();
        expect(resources.fr).toBeDefined();
    });

    it("translates common namespace strings in English", () => {
        changeLanguage("en");
        expect(i18n.t("nav.projects")).toBe("Projects");
        expect(i18n.t("nav.settings")).toBe("Settings");
        expect(i18n.t("actions.save")).toBe("Save");
        expect(i18n.t("actions.cancel")).toBe("Cancel");
    });

    it("translates common namespace strings in French", () => {
        changeLanguage("fr");
        expect(i18n.t("nav.projects")).toBe("Projets");
        expect(i18n.t("nav.settings")).toBe("Paramètres");
        expect(i18n.t("actions.save")).toBe("Enregistrer");
        expect(i18n.t("actions.cancel")).toBe("Annuler");
    });

    it("translates settings namespace in French and English", () => {
        changeLanguage("en");
        expect(i18n.t("settings:language.title")).toBe("Language");
        expect(i18n.t("settings:language.english")).toBe("English");
        expect(i18n.t("settings:language.french")).toBe("Français");

        changeLanguage("fr");
        expect(i18n.t("settings:language.title")).toBe("Langue");
        expect(i18n.t("settings:language.english")).toBe("Anglais");
        expect(i18n.t("settings:language.french")).toBe("Français");
    });

    it("updates document.documentElement.lang, localStorage and cookie when changing language", () => {
        changeLanguage("fr");
        expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("fr");
        expect(document.cookie).toContain(`${LOCALE_COOKIE_KEY}=fr`);
        expect(document.documentElement.lang).toBe("fr");
        expect(i18n.language).toBe("fr");

        changeLanguage("en");
        expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
        expect(document.cookie).toContain(`${LOCALE_COOKIE_KEY}=en`);
        expect(document.documentElement.lang).toBe("en");
        expect(i18n.language).toBe("en");
    });

    it("getInitialLocale reads from localStorage", () => {
        localStorage.setItem(LOCALE_STORAGE_KEY, "fr");
        expect(getInitialLocale()).toBe("fr");
    });

    it("contains complete translations for all major namespaces in both languages", () => {
        const namespaces = [
            "common",
            "auth",
            "settings",
            "chat",
            "documents",
            "workflows",
            "tabular",
        ] as const;

        for (const ns of namespaces) {
            expect(resources.en[ns]).toBeDefined();
            expect(resources.fr[ns]).toBeDefined();
            expect(Object.keys(resources.en[ns]).length).toBeGreaterThan(0);
            expect(Object.keys(resources.fr[ns]).length).toBeGreaterThan(0);
        }
    });
});
