"use client";

import { useTranslation } from "react-i18next";
import "@/i18n";
import { AuthDividerUI } from "@/shared/ui/AuthDividerUI";

export function AuthDivider() {
    const { t } = useTranslation(["auth", "common"]);
    return <AuthDividerUI label={t("auth:divider", "or")} />;
}
