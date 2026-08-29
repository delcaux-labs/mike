import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OnboardingPracticePage from "./page";

const { push, replace, completeOnboarding } = vi.hoisted(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    completeOnboarding: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push, replace }),
}));

vi.mock("@/app/contexts/AuthContext", () => ({
    useAuth: () => ({
        user: { id: "user-1", email: "alex@example.com" },
        authLoading: false,
    }),
}));

vi.mock("@/app/contexts/UserProfileContext", () => ({
    useUserProfile: () => ({
        profile: {
            displayName: "Alex",
            organisation: "",
            jurisdiction: "France",
            practiceSetting: "private_practice",
            professionalTitle: "Associate",
            practiceAreas: ["Arbitration"],
        },
        loading: false,
        completeOnboarding,
    }),
}));

vi.mock("@/app/components/site-logo", () => ({
    SiteLogo: () => <div>LexHub</div>,
}));

describe("OnboardingPracticePage", () => {
    beforeEach(() => {
        push.mockReset();
        replace.mockReset();
        completeOnboarding.mockReset();
        completeOnboarding.mockResolvedValue(true);
    });

    it("renders step 2 in English by default and allows finishing", async () => {
        const { changeLanguage } = await import("@/i18n");
        changeLanguage("en");
        const user = userEvent.setup();
        render(<OnboardingPracticePage />);

        expect(screen.getByText("Step 2 of 2")).toBeInTheDocument();
        expect(screen.getByText("Your legal practice")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Skip" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Finish" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Finish" }));

        await waitFor(() =>
            expect(completeOnboarding).toHaveBeenCalledWith({
                jurisdiction: "France",
                practiceSetting: "private_practice",
                professionalTitle: "Associate",
                practiceAreas: ["Arbitration"],
            }),
        );
        expect(replace).toHaveBeenCalledWith("/assistant");
    });

    it("allows skipping onboarding step 2", async () => {
        const { changeLanguage } = await import("@/i18n");
        changeLanguage("en");
        const user = userEvent.setup();
        render(<OnboardingPracticePage />);

        await user.click(screen.getByRole("button", { name: "Skip" }));

        await waitFor(() =>
            expect(completeOnboarding).toHaveBeenCalledWith({}),
        );
        expect(replace).toHaveBeenCalledWith("/assistant");
    });

    it("renders in French when language is switched", async () => {
        const { changeLanguage } = await import("@/i18n");
        const { act } = await import("@testing-library/react");
        act(() => {
            changeLanguage("fr");
        });
        render(<OnboardingPracticePage />);

        expect(screen.getByText("Étape 2 sur 2")).toBeInTheDocument();
        expect(screen.getByText("Votre pratique juridique")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Retour" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Passer" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Terminer" })).toBeInTheDocument();

        act(() => {
            changeLanguage("en");
        });
    });
});
