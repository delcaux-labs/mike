"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/i18n";
import { PillButton } from "@/app/components/ui/pill-button";
import { Modal } from "@/app/components/modals/Modal";
import { FieldLabel } from "@/app/components/ui/form-field";
import { SettingsTextInput } from "@/app/components/settings/SettingsTextInput";
import { useAuth } from "@/app/contexts/AuthContext";
import { useUserProfile } from "@/app/contexts/UserProfileContext";
import { ConfirmPopup } from "@/app/components/popups/ConfirmPopup";
import {
    MfaVerificationPopup,
    needsMfaVerification,
} from "@/app/components/popups/MfaVerificationPopup";
import { WarningPopup } from "@/app/components/popups/WarningPopup";
import { deleteAccount, isMfaRequiredError } from "@/app/lib/mikeApi";
import { changeLanguage, SupportedLocale } from "@/i18n";
import { SettingsSection } from "./SettingsSection";

const isDev = process.env.NODE_ENV !== "production";
const devLog = (...args: Parameters<typeof console.log>) => {
    if (isDev) console.log(...args);
};

interface EmailWarning {
    title: string;
    message: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const { t, i18n } = useTranslation(["settings", "common"]);
    const { user, signOut, updateEmail } = useAuth();
    const { profile, updateDisplayName, updateOrganisation } =
        useUserProfile();
    const [displayName, setDisplayName] = useState("");
    const [isSavingName, setIsSavingName] = useState(false);
    const [saved, setSaved] = useState(false);
    const [nameError, setNameError] = useState<string | null>(null);
    const [organisation, setOrganisation] = useState("");
    const [isSavingOrg, setIsSavingOrg] = useState(false);
    const [orgSaved, setOrgSaved] = useState(false);
    const [orgError, setOrgError] = useState<string | null>(null);
    const [email, setEmail] = useState("");
    const [isSavingEmail, setIsSavingEmail] = useState(false);
    const [emailSaved, setEmailSaved] = useState(false);
    const [emailStatus, setEmailStatus] = useState<string | null>(null);
    const [emailWarning, setEmailWarning] = useState<EmailWarning | null>(null);
    const [emailMfaOpen, setEmailMfaOpen] = useState(false);
    const [googleEmailModalOpen, setGoogleEmailModalOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [accountDeleteMfaOpen, setAccountDeleteMfaOpen] = useState(false);
    const requiresPasswordForEmailChange =
        user?.createdWithGoogle === true && profile?.passwordSet !== true;

    // Each field syncs from the profile independently. A combined effect
    // (both setters, keyed on both values) wiped in-progress text from the
    // sibling input whenever one field's blur-autosave refreshed the
    // profile; per-field effects don't run then, because the sibling's own
    // profile value did not change. Deliberately NO focused-input guard
    // here: skipping the sync while focused let a profile that loads after
    // mount leave the focused input empty, and blurring it then saved ""
    // over the stored name.
    useEffect(() => {
        setDisplayName(profile?.displayName ?? "");
    }, [profile?.displayName]);

    useEffect(() => {
        setOrganisation(profile?.organisation ?? "");
    }, [profile?.organisation]);

    useEffect(() => {
        if (user?.email) {
            setEmail(user.pendingEmail || user.email);
        }
    }, [user?.email, user?.pendingEmail]);

    useEffect(() => {
        if (
            new URLSearchParams(window.location.search).get("emailChange") !==
                "processed" ||
            !user
        ) {
            return;
        }
        setEmailStatus(
            user.pendingEmail
                ? "One confirmation was accepted. Confirm the email change from both your current and new addresses to finish."
                : "Email updated.",
        );
        window.history.replaceState({}, "", "/settings");
    }, [user]);

    const handleDeleteAccount = async () => {
        devLog("[account/mfa] delete account requested");
        setIsDeleting(true);
        try {
            if (await needsMfaVerification()) {
                setDeleteConfirm(false);
                setAccountDeleteMfaOpen(true);
                setIsDeleting(false);
                return;
            }
            await deleteAccount();
            await signOut();
            router.push("/");
        } catch (error) {
            setIsDeleting(false);
            devLog("[account/mfa] delete account failed", {
                isMfaRequired: isMfaRequiredError(error),
                error,
            });
            if (isMfaRequiredError(error)) {
                setDeleteConfirm(false);
                setAccountDeleteMfaOpen(true);
                return;
            }
            setDeleteConfirm(false);
            alert("Failed to delete account. Please try again.");
        }
    };

    const handleSaveEmail = async () => {
        if (requiresPasswordForEmailChange) {
            setGoogleEmailModalOpen(true);
            return;
        }
        const nextEmail = email.trim();
        if (!nextEmail || nextEmail === user?.email) return;

        devLog("[account/mfa] save email requested");
        setIsSavingEmail(true);
        setEmailStatus(null);
        setEmailWarning(null);
        try {
            if (await needsMfaVerification()) {
                setEmailMfaOpen(true);
                return;
            }

            const updatedUser = await updateEmail(nextEmail);
            const pendingEmail = updatedUser.pendingEmail;
            setEmail(pendingEmail || updatedUser.email);
            setEmailSaved(true);
            setEmailStatus(
                pendingEmail
                    ? `Confirmation sent to your current address and ${pendingEmail}. Confirm both messages to finish the change. Your current email remains ${updatedUser.email} until then.`
                    : "Email updated.",
            );
            setTimeout(() => setEmailSaved(false), 2000);
        } catch (error: unknown) {
            devLog("[account/mfa] save email failed", { error });
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to update email. Please try again.";

            if (isAlreadyRegisteredEmailError(message)) {
                setEmail(user?.pendingEmail || user?.email || "");
                setEmailWarning({
                    title: "Email already registered",
                    message: "An account with this email already exists.",
                });
                return;
            }

            if (isEmailRateLimitError(message)) {
                setEmail(user?.pendingEmail || user?.email || "");
                setEmailWarning({
                    title: "Email change unavailable",
                    message:
                        "You can’t change your email this often. Please wait before trying again.",
                });
                return;
            }

            setEmailStatus("Failed to update email. Please try again.");
        } finally {
            setIsSavingEmail(false);
        }
    };

    const handleSaveDisplayName = async () => {
        const nextName = displayName.trim();
        if (nextName === (profile?.displayName ?? "")) return;
        setIsSavingName(true);
        setNameError(null);
        const success = await updateDisplayName(nextName);
        setIsSavingName(false);

        if (success) {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } else {
            setNameError("Unable to save your name.");
        }
    };

    const handleSaveOrganisation = async () => {
        const nextOrganisation = organisation.trim();
        if (nextOrganisation === (profile?.organisation ?? "")) return;
        setIsSavingOrg(true);
        setOrgError(null);
        const success = await updateOrganisation(nextOrganisation);
        setIsSavingOrg(false);

        if (success) {
            setOrgSaved(true);
            setTimeout(() => setOrgSaved(false), 2000);
        } else {
            setOrgError("Unable to save your organisation.");
        }
    };

    if (!user) return null;

    return (
        <div className="space-y-8">
            {/* Profile Settings */}
            <section className="space-y-3">
                <h2 className="text-2xl font-medium font-serif text-gray-900">
                    {t("settings:profile.title", "Profile")}
                </h2>
                <SettingsSection>
                    <div className="space-y-8 p-4">
                        <div>
                            <div className="flex items-start justify-between gap-3">
                                <FieldLabel>{t("settings:profile.display_name", "Display Name")}</FieldLabel>
                                <span
                                    className={`text-xs ${nameError ? "text-red-600" : "text-gray-400"}`}
                                    aria-live="polite"
                                >
                                    {isSavingName
                                        ? t("common:actions.saving", "Saving...")
                                        : nameError
                                          ? nameError
                                          : saved
                                            ? t("common:actions.saved", "Saved")
                                            : ""}
                                </span>
                            </div>
                            <div className="space-y-2">
                                <SettingsTextInput
                                    type="text"
                                    value={displayName}
                                    onChange={(e) => {
                                        setDisplayName(e.target.value);
                                        setNameError(null);
                                        setSaved(false);
                                    }}
                                    onBlur={() =>
                                        void handleSaveDisplayName()
                                    }
                                    placeholder={t("settings:profile.display_name_placeholder", "Enter your name")}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-start justify-between gap-3">
                                <FieldLabel>{t("settings:profile.organisation", "Organisation")}</FieldLabel>
                                <span
                                    className={`text-xs ${orgError ? "text-red-600" : "text-gray-400"}`}
                                    aria-live="polite"
                                >
                                    {isSavingOrg
                                        ? t("common:actions.saving", "Saving...")
                                        : orgError
                                          ? orgError
                                          : orgSaved
                                            ? t("common:actions.saved", "Saved")
                                            : ""}
                                </span>
                            </div>
                            <div className="space-y-2">
                                <SettingsTextInput
                                    type="text"
                                    value={organisation}
                                    onChange={(e) => {
                                        setOrganisation(e.target.value);
                                        setOrgError(null);
                                        setOrgSaved(false);
                                    }}
                                    onBlur={() =>
                                        void handleSaveOrganisation()
                                    }
                                    placeholder={t("settings:profile.organisation_placeholder", "Enter your organisation")}
                                />
                            </div>
                        </div>
                    </div>
                </SettingsSection>
            </section>

            {/* Language / Langue Selector */}
            <section className="space-y-3">
                <h2 className="text-2xl font-medium font-serif text-gray-900 flex items-center gap-2">
                    <Globe className="h-5 w-5 text-gray-700" />
                    {t("settings:profile.language_title", "Language")}
                </h2>
                <SettingsSection>
                    <div className="space-y-3 p-4">
                        <p className="text-sm text-gray-500">
                            {t("settings:profile.language_description", "Choose your interface language")}
                        </p>
                        <div className="flex gap-2.5">
                            <button
                                type="button"
                                onClick={() => changeLanguage("en")}
                                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                                    i18n.language === "en" || !i18n.language || i18n.language.startsWith("en")
                                        ? "bg-stone-900 text-white border-stone-900 shadow-sm"
                                        : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                                }`}
                                aria-pressed={i18n.language === "en" || !i18n.language || i18n.language.startsWith("en")}
                            >
                                {t("settings:profile.english", "English")}
                            </button>
                            <button
                                type="button"
                                onClick={() => changeLanguage("fr")}
                                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                                    i18n.language === "fr" || i18n.language?.startsWith("fr")
                                        ? "bg-stone-900 text-white border-stone-900 shadow-sm"
                                        : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                                }`}
                                aria-pressed={i18n.language === "fr" || i18n.language?.startsWith("fr")}
                            >
                                {t("settings:profile.french", "Français")}
                            </button>
                        </div>
                    </div>
                </SettingsSection>
            </section>

            {/* Email */}
            <section className="space-y-3">
                <h2 className="text-2xl font-medium font-serif text-gray-900">
                    {t("settings:profile.email", "Email")}
                </h2>
                <SettingsSection>
                    <div className="space-y-2 p-4">
                        <SettingsTextInput
                            type="email"
                            value={email}
                            disabled={requiresPasswordForEmailChange}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setEmailStatus(null);
                                setEmailWarning(null);
                                setEmailSaved(false);
                            }}
                            placeholder={t("settings:profile.email_placeholder", "Enter your email")}
                        />
                        {emailStatus ? (
                            <p className="text-xs text-gray-500">
                                {emailStatus}
                            </p>
                        ) : user.pendingEmail ? (
                            <p className="text-xs text-gray-500">
                                {t("settings:profile.email_pending", "Pending confirmation: {{email}}", { email: user.pendingEmail })}
                            </p>
                        ) : null}
                        {emailStatus && (
                            <p className="text-xs text-gray-400">
                                {t("settings:profile.current_email", "Current email: {{email}}", { email: user.email })}
                            </p>
                        )}
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={handleSaveEmail}
                                disabled={
                                    isSavingEmail ||
                                    (!requiresPasswordForEmailChange &&
                                        (!email.trim() ||
                                             email.trim() === user.email ||
                                             email.trim() ===
                                                 user.pendingEmail ||
                                             emailSaved))
                                }
                                className="text-xs font-medium text-gray-700 transition-colors hover:text-gray-950 disabled:cursor-not-allowed disabled:text-gray-400"
                            >
                                {requiresPasswordForEmailChange
                                    ? t("common:actions.update", "Update")
                                    : isSavingEmail
                                    ? t("common:actions.saving", "Saving...")
                                    : emailSaved
                                      ? t("common:actions.saved", "Saved")
                                      : t("common:actions.save", "Save")}
                            </button>
                        </div>
                    </div>
                </SettingsSection>
            </section>

            {/* Plan */}
            <section className="space-y-3">
                <h2 className="text-2xl font-medium font-serif text-gray-900">
                    {t("settings:profile.usage_plan", "Usage Plan")}
                </h2>
                <SettingsSection>
                    <div className="p-4">
                        <p className="text-base font-medium text-gray-500 capitalize">
                            {profile?.tier || t("settings:profile.plan_free", "Free")}
                        </p>
                    </div>
                </SettingsSection>
            </section>

            {/* Danger Zone */}
            <section className="space-y-3">
                <h2 className="text-2xl font-medium font-serif text-red-600">
                    {t("settings:profile.danger_zone", "Danger Zone")}
                </h2>
                <SettingsSection>
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-gray-700">
                                {t("settings:profile.delete_account", "Delete account")}
                            </p>
                            <p className="text-sm text-gray-500">
                                {t("settings:profile.delete_account_desc", "Permanently delete your account and all associated data. This action cannot be undone.")}
                            </p>
                        </div>
                        <PillButton
                            tone="danger"
                            size="sm"
                            onClick={() => setDeleteConfirm(true)}
                            disabled={isDeleting}
                            className="w-full shrink-0 sm:w-auto"
                        >
                            <Trash2 className="h-4 w-4 shrink-0" />
                            {t("settings:profile.delete_account", "Delete account")}
                        </PillButton>
                    </div>
                </SettingsSection>
            </section>
            <ConfirmPopup
                open={deleteConfirm}
                title="Delete account?"
                message="This will permanently delete your account and all associated data. This action cannot be undone."
                confirmLabel="Delete"
                confirmStatus={isDeleting ? "loading" : "idle"}
                cancelLabel="Cancel"
                onCancel={() => {
                    if (isDeleting) return;
                    setDeleteConfirm(false);
                }}
                onConfirm={() => void handleDeleteAccount()}
            />
            <WarningPopup
                open={!!emailWarning}
                title={emailWarning?.title}
                message={emailWarning?.message}
                onClose={() => setEmailWarning(null)}
            />
            <Modal
                open={googleEmailModalOpen}
                onClose={() => setGoogleEmailModalOpen(false)}
                breadcrumbs={["Account", "Change email"]}
                size="sm"
                className="h-auto"
                primaryAction={{
                    label: "Go to Security",
                    onClick: () => {
                        setGoogleEmailModalOpen(false);
                        router.push("/settings/security");
                    },
                }}
            >
                <p className="pb-5 text-sm leading-relaxed text-gray-600">
                    Your account was created with Google. To change your email,
                    first add a password in Settings &gt; Security &gt; Password.
                </p>
            </Modal>
            <MfaVerificationPopup
                open={accountDeleteMfaOpen}
                onCancel={() => setAccountDeleteMfaOpen(false)}
                onVerified={() => {
                    devLog(
                        "[account/mfa] account delete verification callback",
                    );
                    setAccountDeleteMfaOpen(false);
                    void handleDeleteAccount();
                }}
                title="Two-factor verification required"
                message="Account deletion is sensitive. Enter a code from your authenticator app to continue."
            />
            <MfaVerificationPopup
                open={emailMfaOpen}
                onCancel={() => setEmailMfaOpen(false)}
                onVerified={() => {
                    devLog("[account/mfa] email verification callback");
                    setEmailMfaOpen(false);
                    void handleSaveEmail();
                }}
                title="Two-factor verification required"
                message="Email changes are sensitive. Enter a code from your authenticator app to continue."
            />
        </div>
    );
}

function isAlreadyRegisteredEmailError(message: string) {
    return message
        .toLowerCase()
        .includes("a user with this email address has already been registered");
}

function isEmailRateLimitError(message: string) {
    return /email.*rate limit|rate limit.*email/i.test(message);
}
