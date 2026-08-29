import { render, screen, waitFor } from "@testing-library/react";
import { act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InitialView } from "./InitialView";

const { mockQuickActions } = vi.hoisted(() => ({
    mockQuickActions: [
        {
            id: "qa-1",
            workflow_id: "wf-1",
            name: "Proofread",
            prompt: "",
            document_upload: false,
            surface: "app" as const,
            enabled: true,
            sort_order: 0,
            workflow: { id: "wf-1", title: "Proofread" },
        },
        {
            id: "qa-2",
            workflow_id: "wf-2",
            name: "Compare Documents",
            prompt: "",
            document_upload: false,
            surface: "app" as const,
            enabled: true,
            sort_order: 1,
            workflow: { id: "wf-2", title: "Compare Documents" },
        },
        {
            id: "qa-3",
            workflow_id: "wf-3",
            name: "Extract Key Terms",
            prompt: "",
            document_upload: false,
            surface: "app" as const,
            enabled: true,
            sort_order: 2,
            workflow: { id: "wf-3", title: "Extract Key Terms" },
        },
        {
            id: "qa-4",
            workflow_id: "wf-4",
            name: "Draft from Template",
            prompt: "",
            document_upload: true,
            surface: "app" as const,
            enabled: true,
            sort_order: 3,
            workflow: { id: "wf-4", title: "Draft from Template" },
        },
    ],
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({
        user: { id: "user-1", email: "fadel@example.com" },
    }),
}));

vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile: () => ({
        profile: {
            displayName: "Fadel mamar Seydou",
            quickActionsVisible: true,
        },
    }),
}));

vi.mock("@/app/lib/mikeApi", () => ({
    listQuickActions: vi.fn().mockResolvedValue(mockQuickActions),
    createQuickAction: vi.fn(),
    updateQuickAction: vi.fn(),
    listWorkflows: vi.fn().mockResolvedValue([]),
}));

vi.mock("./ChatInput", () => ({
    ChatInput: () => <div data-testid="chat-input" />,
}));

describe("InitialView Quick Actions Localization", () => {
    beforeEach(() => {
        window.localStorage.setItem("mike.quickActions.databaseMigrated", "1");
    });

    it("renders quick actions in English when locale is en", async () => {
        const { changeLanguage } = await import("@/i18n");
        act(() => {
            changeLanguage("en");
        });
        render(<InitialView onSubmit={vi.fn()} />);

        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Proofread" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Compare Documents" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Extract Key Terms" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Draft from Template" })).toBeInTheDocument();
        });
    });

    it("renders quick actions in French when locale is fr", async () => {
        const { changeLanguage } = await import("@/i18n");
        act(() => {
            changeLanguage("fr");
        });
        render(<InitialView onSubmit={vi.fn()} />);

        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Relecture et correction" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Comparer des documents" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Extraire les clauses clés" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Rédiger à partir d'un modèle" })).toBeInTheDocument();
        });

        act(() => {
            changeLanguage("en");
        });
    });
});
