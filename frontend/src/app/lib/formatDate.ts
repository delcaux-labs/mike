import i18n from "@/i18n";

export interface FormatDateOptions {
    includeTime?: boolean;
    locale?: string;
}

/**
 * Formats a date string, timestamp, or Date object adhering to the active user locale.
 * For French (fr), outputs French standard formatting (DD MMM YYYY or DD/MM/YYYY).
 * For English (en), outputs English formatting (MMM DD, YYYY).
 */
export function formatDate(
    value: string | number | Date | null | undefined,
    options?: FormatDateOptions,
): string {
    if (!value) return "";
    const date =
        typeof value === "object" && value instanceof Date
            ? value
            : new Date(value);
    if (isNaN(date.getTime())) return "";

    const activeLocale =
        options?.locale ??
        (i18n.language?.startsWith("fr") ? "fr-FR" : "en-US");

    if (options?.includeTime) {
        return date.toLocaleDateString(activeLocale, {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    if (activeLocale.startsWith("fr")) {
        return date.toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

/**
 * Formats a date in numeric format (e.g. DD/MM/YYYY for French, MM/DD/YYYY for US).
 */
export function formatNumericDate(
    value: string | number | Date | null | undefined,
    locale?: string,
): string {
    if (!value) return "";
    const date =
        typeof value === "object" && value instanceof Date
            ? value
            : new Date(value);
    if (isNaN(date.getTime())) return "";

    const activeLocale =
        locale ?? (i18n.language?.startsWith("fr") ? "fr-FR" : "en-US");

    return date.toLocaleDateString(activeLocale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}
