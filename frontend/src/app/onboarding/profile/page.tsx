"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import "@/i18n";
import { OnboardingShell } from "@/app/components/auth/OnboardingShell";
import { authInputClassName } from "@/app/components/auth/authStyles";
import { Input } from "@/app/components/ui/input";
import { PillButton } from "@/app/components/ui/pill-button";
import { FullScreenLoader } from "@/app/components/shared/FullScreenLoader";
import { useAuth } from "@/app/contexts/AuthContext";
import { useUserProfile } from "@/app/contexts/UserProfileContext";
import { updateUserProfile } from "@/app/lib/mikeApi";
import { FieldLabel } from "@/app/components/ui/form-field";

export default function OnboardingProfilePage() {
    const router = useRouter();
    const { user, authLoading } = useAuth();
    const { profile, loading } = useUserProfile();

    useEffect(() => {
        if (!authLoading && !user) router.replace("/login");
    }, [authLoading, router, user]);

    if (authLoading || loading || !user || !profile) {
        return <FullScreenLoader />;
    }

    return (
        <ProfileDetailsForm
            key={user.id}
            initialName={profile.displayName ?? ""}
            initialOrganisation={profile.organisation ?? ""}
        />
    );
}

function ProfileDetailsForm({
    initialName,
    initialOrganisation,
}: {
    initialName: string;
    initialOrganisation: string;
}) {
    const { t } = useTranslation(["auth", "common"]);
    const router = useRouter();
    const { reloadProfile } = useUserProfile();
    const [name, setName] = useState(initialName);
    const [organisation, setOrganisation] = useState(initialOrganisation);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const displayName = name.trim();

        setSubmitting(true);
        setError(null);
        try {
            await updateUserProfile({
                displayName: displayName || null,
                organisation: organisation.trim() || null,
            });
            await reloadProfile();
            router.push("/onboarding/practice");
        } catch (submitError) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : t("auth:onboarding.error_saving_details", "Unable to save your details"),
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <OnboardingShell
            step={t("auth:onboarding.step1", "Step 1 of 2")}
            title={t("auth:onboarding.step1_title", "Tell us about you")}
            description={t("auth:onboarding.step1_desc", "Add the details we should use across LexHub.")}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <FieldLabel htmlFor="name">
                        {t("auth:onboarding.name_label", "Name")}
                    </FieldLabel>
                    <Input
                        id="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder={t("auth:onboarding.name_placeholder", "Enter your name")}
                        maxLength={200}
                        autoComplete="name"
                        className={`w-full ${authInputClassName}`}
                    />
                </div>

                <div>
                    <FieldLabel htmlFor="organisation">
                        {t("auth:onboarding.organisation_label", "Organisation")}
                    </FieldLabel>
                    <Input
                        id="organisation"
                        value={organisation}
                        onChange={(event) =>
                            setOrganisation(event.target.value)
                        }
                        placeholder={t("auth:onboarding.organisation_placeholder", "Enter your organisation")}
                        maxLength={200}
                        autoComplete="organization"
                        className={`w-full ${authInputClassName}`}
                    />
                </div>

                {error && (
                    <div
                        className="rounded bg-red-50 p-3 text-sm text-red-600"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <div className="pt-2">
                    <PillButton
                        type="submit"
                        tone="black"
                        size="normal"
                        disabled={submitting}
                        className="w-full"
                    >
                        {submitting
                            ? t("auth:onboarding.saving", "Saving...")
                            : t("auth:onboarding.continue", "Continue")}
                    </PillButton>
                </div>
            </form>
        </OnboardingShell>
    );
}
