import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export interface EmptyStateProps {
    /** Rendered at 32px; pass the bare icon, the wrapper sizes it. */
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** Usually a `PillButton` or `Button`. */
    action?: ReactNode;
    tone?: "default" | "error";
    className?: string;
}

/**
 * Standard liquid-glass empty state container: icon, serif display heading, muted body copy, and optional action.
 */
export function EmptyState({
    icon,
    title,
    description,
    action,
    tone = "default",
    className,
}: EmptyStateProps) {
    return (
        <div
            data-slot="empty-state"
            className={cn("flex flex-col items-start text-left", className)}
        >
            {icon ? (
                <span
                    data-slot="empty-state-icon"
                    aria-hidden="true"
                    className="mb-4 inline-flex [&>*]:h-8 [&>*]:w-8"
                >
                    {icon}
                </span>
            ) : null}
            <p className="font-serif text-2xl font-medium text-gray-900">
                {title}
            </p>
            {description ? (
                <p
                    data-slot="empty-state-description"
                    className={cn(
                        "mt-1 max-w-xs text-xs",
                        tone === "error" ? "text-red-500" : "text-gray-400",
                    )}
                >
                    {description}
                </p>
            ) : null}
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}
