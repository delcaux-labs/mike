import { type ButtonHTMLAttributes, type ReactElement } from "react";
import { cn } from "../utils/cn";
import {
    LIQUID_GLASS_HOVER_CLASS,
    LIQUID_GLASS_SUBTLE_CLASS,
} from "../tokens/surface";

export type GlassIconButtonProps = Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className"
> & {
    className?: string;
    /** Required: icon-only controls must supply an accessible name. */
    "aria-label": string;
};

const BASE_CLASS =
    `flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-500 ${LIQUID_GLASS_SUBTLE_CLASS} ${LIQUID_GLASS_HOVER_CLASS} backdrop-blur-xl transition-colors hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2`;

export function glassIconButtonClassName(className?: string): string {
    return cn(BASE_CLASS, className);
}

/**
 * Circular glass icon button for modal dismiss, panel close, and compact actions.
 */
export function GlassIconButton({
    type = "button",
    className,
    ...props
}: GlassIconButtonProps): ReactElement {
    return (
        <button
            type={type}
            className={glassIconButtonClassName(className)}
            {...props}
        />
    );
}
