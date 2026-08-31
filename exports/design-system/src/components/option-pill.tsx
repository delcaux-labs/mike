import type { ButtonHTMLAttributes, ReactElement } from "react";
import { cn } from "../utils/cn";
import {
    LIQUID_GLASS_HOVER_CLASS,
    LIQUID_GLASS_SUBTLE_CLASS,
} from "../tokens/surface";

export type OptionPillProps = ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * Compact removable option pill control.
 */
export function OptionPill({
    type = "button",
    className,
    ...props
}: OptionPillProps): ReactElement {
    return (
        <button
            type={type}
            data-slot="option-pill"
            className={cn(
                `inline-flex max-w-full items-center justify-center gap-1.5 rounded-full px-2 py-1 text-xs font-normal text-gray-700 ${LIQUID_GLASS_SUBTLE_CLASS} ${LIQUID_GLASS_HOVER_CLASS} transition-colors disabled:cursor-not-allowed disabled:opacity-40`,
                className,
            )}
            {...props}
        />
    );
}
