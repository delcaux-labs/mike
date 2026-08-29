"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/i18n";
import { useAuth } from "@/app/contexts/AuthContext";
import { settingsTabButtonClassName } from "./settingsStyles";

interface TabDef {
    id: string;
    labelKey: string;
    fallback: string;
    href: string;
}

const TABS: TabDef[] = [
    { id: "account", labelKey: "tabs.profile", fallback: "Profile", href: "/settings" },
    {
        id: "personalisation",
        labelKey: "tabs.personalisation",
        fallback: "Personalisation",
        href: "/settings/personalisation",
    },
    { id: "appearance", labelKey: "tabs.appearance", fallback: "Appearance", href: "/settings/appearance" },
    { id: "features", labelKey: "tabs.features", fallback: "Features", href: "/settings/features" },
    {
        id: "privacy-data",
        labelKey: "tabs.privacy",
        fallback: "Privacy & Data",
        href: "/settings/privacy-data",
    },
    { id: "security", labelKey: "tabs.security", fallback: "Security", href: "/settings/security" },
    { id: "models", labelKey: "tabs.models", fallback: "Model Preferences", href: "/settings/models" },
    {
        id: "byok",
        labelKey: "tabs.byok",
        fallback: "Bring Your Own Keys",
        href: "/settings/byok",
    },
    { id: "connectors", labelKey: "tabs.connectors", fallback: "Connectors", href: "/settings/connectors" },
];

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, authLoading } = useAuth();
    const { t } = useTranslation("settings");

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push("/");
        }
    }, [isAuthenticated, authLoading, router]);

    if (authLoading) {
        return (
            <div className="h-dvh flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="flex h-full flex-col overflow-y-auto">
            <header className="mx-auto flex h-16 w-full max-w-5xl shrink-0 items-end px-6 pb-2 md:h-24 md:pb-4">
                <h1 className="text-4xl font-medium font-eb-garamond">
                    {t("title", "Settings")}
                </h1>
            </header>

            <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-10 pt-4 md:pt-6">
                <div className="grid grid-cols-1 gap-y-6 md:grid-cols-[224px_minmax(0,1fr)] md:gap-x-10">
                    <nav
                        aria-label="Settings"
                        className="z-10 -ml-3 min-w-0 self-start md:sticky md:top-4"
                    >
                        <div className="-m-1 min-w-0 p-1">
                            <div className="-m-1 min-w-0 overflow-x-auto overflow-y-hidden p-1">
                                <ul className="mb-0 flex gap-1 md:flex-col">
                                    {TABS.map((tab) => {
                                        const active =
                                            pathname === tab.href ||
                                            (tab.href !== "/settings" &&
                                                pathname.startsWith(tab.href));
                                        return (
                                            <li key={tab.id}>
                                                <button
                                                    type="button"
                                                    aria-current={
                                                        active
                                                            ? "page"
                                                            : undefined
                                                    }
                                                    onClick={() =>
                                                        router.push(tab.href)
                                                    }
                                                    className={settingsTabButtonClassName(
                                                        active,
                                                    )}
                                                >
                                                    {t(tab.labelKey, tab.fallback)}
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </div>
                    </nav>

                    <div className="min-w-0 outline-none">{children}</div>
                </div>
            </main>
        </div>
    );
}
