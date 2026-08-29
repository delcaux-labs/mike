import { describe, expect, it } from "vitest";
import { getWorkflowTitle, getWorkflowPackTitle } from "./workflowTitle";
import type { Workflow, WorkflowAddon } from "@/app/components/shared/types";

describe("workflowTitle", () => {
    const mockT = (key: string, options?: string | { defaultValue?: string }) => {
        const defaultVal = typeof options === "string" ? options : options?.defaultValue;
        const translations: Record<string, string> = {
            "workflows:titles.compare-documents": "Comparer des documents",
            "workflows:titles.proofread": "Relecture et correction",
            "workflows:titles.commercial-agreement-tabular-review":
                "Revue tabulaire de contrat commercial",
            "workflows:packs.eu-gdpr": "Pack RGPD UE",
        };
        return translations[key] ?? defaultVal ?? key;
    };

    it("translates workflow by slug", () => {
        const wf = {
            id: "1",
            user_id: null,
            metadata: {
                name: "compare-documents",
                title: "Compare Documents",
                description: null,
                type: "assistant" as const,
                contributors: [],
                language: "en",
                version: "1.0",
                practice: null,
                jurisdictions: null,
            },
            skill_md: null,
            columns_config: null,
            is_system: true,
            created_at: "",
        } as Workflow;

        expect(getWorkflowTitle(wf, mockT)).toBe("Comparer des documents");
    });

    it("translates workflow from title string", () => {
        expect(getWorkflowTitle("Compare Documents", mockT)).toBe(
            "Comparer des documents",
        );
    });

    it("preserves custom user-created workflow title", () => {
        const customWf = {
            id: "2",
            user_id: "user-1",
            metadata: {
                name: "my-custom-flow",
                title: "My Custom NDA Review",
                description: null,
                type: "assistant" as const,
                contributors: [],
                language: "en",
                version: "1.0",
                practice: null,
                jurisdictions: null,
            },
            skill_md: null,
            columns_config: null,
            is_system: false,
            created_at: "",
        } as Workflow;

        expect(getWorkflowTitle(customWf, mockT)).toBe("My Custom NDA Review");
    });

    it("translates workflow add-on title", () => {
        const addon = {
            id: "addon-1",
            addon_key: "proofread",
            title: "Proofread",
            type: "assistant",
            practice: null,
            jurisdictions: null,
            pack_key: "eu-gdpr",
            pack_title: "EU GDPR Pack",
        } as unknown as WorkflowAddon;

        expect(getWorkflowTitle(addon, mockT)).toBe("Relecture et correction");
    });

    it("translates pack title", () => {
        expect(getWorkflowPackTitle("eu-gdpr", mockT)).toBe("Pack RGPD UE");
        expect(getWorkflowPackTitle("Custom Pack", mockT)).toBe("Custom Pack");
    });
});
