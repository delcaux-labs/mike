import type { Workflow, WorkflowAddon } from "@/app/components/shared/types";

export type TranslationFn = (...args: any[]) => any;

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

/**
 * Returns the localized display title for a workflow.
 * Uses the workflow's slug/key or English title to look up `workflows:titles.<slug>`,
 * falling back to the raw title for user-created custom workflows.
 */
export function getWorkflowTitle(
    workflowOrTitle: Workflow | WorkflowAddon | string | null | undefined,
    t?: TranslationFn,
): string {
    if (!workflowOrTitle) return "";

    let rawTitle = "";
    let key = "";

    if (typeof workflowOrTitle === "string") {
        rawTitle = workflowOrTitle;
        key = slugify(workflowOrTitle);
    } else if ("metadata" in workflowOrTitle && workflowOrTitle.metadata) {
        rawTitle = workflowOrTitle.metadata.title || "";
        key =
            workflowOrTitle.metadata.name ||
            workflowOrTitle.default_key ||
            slugify(rawTitle);
    } else if ("title" in workflowOrTitle) {
        rawTitle = workflowOrTitle.title || "";
        key = ("addon_key" in workflowOrTitle ? workflowOrTitle.addon_key : "") || slugify(rawTitle);
    }

    if (!t || !key) return rawTitle;

    // Try key-based lookup first
    const translated = t(`workflows:titles.${key}`, rawTitle);
    if (translated && typeof translated === "string" && translated !== `workflows:titles.${key}`) {
        return translated;
    }

    // Try slugified raw title as fallback
    const titleSlug = slugify(rawTitle);
    if (titleSlug && titleSlug !== key) {
        const titleTranslated = t(`workflows:titles.${titleSlug}`, rawTitle);
        if (titleTranslated && typeof titleTranslated === "string" && titleTranslated !== `workflows:titles.${titleSlug}`) {
            return titleTranslated;
        }
    }

    return rawTitle;
}

/**
 * Returns the localized display title for an add-on pack.
 */
export function getWorkflowPackTitle(
    packKeyOrTitle: string | null | undefined,
    t?: TranslationFn,
): string {
    if (!packKeyOrTitle) return "";
    if (!t) return packKeyOrTitle;

    const key = slugify(packKeyOrTitle);
    const translated = t(`workflows:packs.${key}`, packKeyOrTitle);
    if (translated && typeof translated === "string" && translated !== `workflows:packs.${key}`) {
        return translated;
    }

    return packKeyOrTitle;
}
