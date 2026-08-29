"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/i18n";
import { GoogleIconUI } from "@/shared/ui/GoogleIconUI";
import { PillButton } from "@/app/components/ui/pill-button";
import { startGoogleOAuth } from "@/app/lib/authApi";

interface GoogleAuthButtonProps {
    onError: (message: string) => void;
    disabled?: boolean;
    onLoadingChange?: (loading: boolean) => void;
}

export function GoogleAuthButton({
    onError,
    disabled = false,
    onLoadingChange,
}: GoogleAuthButtonProps) {
    const { t } = useTranslation(["auth", "common"]);
    const [loading, setLoading] = useState(false);

    const handleGoogleAuth = async () => {
        setLoading(true);
        onLoadingChange?.(true);
        onError("");

        try {
            const { url } = await startGoogleOAuth("/onboarding/profile");
            window.location.assign(url);
        } catch (error: unknown) {
            onError(
                error instanceof Error
                    ? error.message
                    : t("auth:login.google_error", "Unable to continue with Google"),
            );
            setLoading(false);
            onLoadingChange?.(false);
        }
    };

    return (
        <PillButton
            type="button"
            tone="white"
            size="normal"
            className="w-full"
            disabled={disabled || loading}
            onClick={() => void handleGoogleAuth()}
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <GoogleIconUI className="h-4 w-4" />
            )}
            {loading
                ? t("auth:login.google_continuing", "Continuing…")
                : t("auth:login.continue_with_google", "Continue with Google")}
        </PillButton>
    );
}
