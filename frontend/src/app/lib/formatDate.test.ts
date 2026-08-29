import { describe, expect, it, beforeEach } from "vitest";
import { formatDate, formatNumericDate } from "./formatDate";
import { changeLanguage } from "@/i18n";

describe("formatDate utility", () => {
    beforeEach(() => {
        changeLanguage("en");
    });

    it("formats dates in English standard", () => {
        changeLanguage("en");
        const dateStr = "2026-08-15T12:00:00.000Z";
        const result = formatDate(dateStr);
        expect(result).toContain("2026");
        expect(result).toContain("Aug");
    });

    it("formats dates in French standard when locale is fr", () => {
        changeLanguage("fr");
        const dateStr = "2026-08-15T12:00:00.000Z";
        const result = formatDate(dateStr);
        expect(result).toContain("2026");
        expect(result).toMatch(/15\s+ao[uû]t\s+2026/i);
    });

    it("formats numeric dates according to locale (DD/MM/YYYY for French)", () => {
        const dateStr = "2026-08-15T12:00:00.000Z";
        const frNumeric = formatNumericDate(dateStr, "fr-FR");
        // French numeric is 15/08/2026
        expect(frNumeric).toMatch(/^15\/08\/2026$/);
    });

    it("returns empty string for null or invalid dates", () => {
        expect(formatDate(null)).toBe("");
        expect(formatDate(undefined)).toBe("");
        expect(formatDate("invalid-date")).toBe("");
        expect(formatNumericDate(null)).toBe("");
    });
});
