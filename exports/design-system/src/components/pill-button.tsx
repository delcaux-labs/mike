import {
    type ButtonHTMLAttributes,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "../utils/cn";
import {
    LIQUID_GLASS_FLAT_CLASS,
    LIQUID_GLASS_HOVER_CLASS,
} from "../tokens/surface";

export type PillButtonTone = "black" | "white" | "blue" | "danger";
export type PillButtonSize = "sm" | "normal";

export type PillButtonProps = Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className"
> & {
    children?: ReactNode;
    className?: string;
    tone: PillButtonTone;
    size?: PillButtonSize;
};

const toneClasses: Record<PillButtonTone, string> = {
    black: "bg-gray-950/88 text-white shadow-[0_3px_9px_rgba(15,23,42,0.10),inset_1px_1px_0_rgba(255,255,255,0.22),inset_-1px_-1px_0_rgba(255,255,255,0.10),inset_-4px_-4px_9px_rgba(15,23,42,0.2)] backdrop-blur-xl hover:bg-gray-900/90 disabled:hover:bg-gray-950/88",
    white: `${LIQUID_GLASS_FLAT_CLASS} ${LIQUID_GLASS_HOVER_CLASS} text-gray-700`,
    blue: "bg-blue-600/90 text-white shadow-[0_3px_9px_rgba(37,99,235,0.10),inset_1px_1px_0_rgba(255,255,255,0.28),inset_-1px_-1px_0_rgba(255,255,255,0.14),inset_-4px_-4px_9px_rgba(29,78,216,0.2)] backdrop-blur-xl hover:bg-blue-600 disabled:hover:bg-blue-600/90",
    danger: "bg-red-600/90 text-white shadow-[0_3px_9px_rgba(127,29,29,0.10),inset_1px_1px_0_rgba(255,255,255,0.22),inset_-1px_-1px_0_rgba(255,255,255,0.12),inset_-4px_-4px_9px_rgba(127,29,29,0.18)] backdrop-blur-xl hover:bg-red-600 disabled:hover:bg-red-600/90",
};

const sizeClasses: Record<PillButtonSize, string> = {
    sm: "px-2 py-1 text-xs",
    normal: "px-4 py-1.5 text-sm",
};

export function pillButtonClassName({
    tone,
    size = "sm",
    className,
}: {
    tone: PillButtonTone;
    size?: PillButtonSize;
    className?: string;
}): string {
    return cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
        toneClasses[tone],
        sizeClasses[size],
        className,
    );
}

/**
 * Signature liquid-glass pill action button.
 */
export function PillButton({
    tone,
    size = "sm",
    type = "button",
    className,
    ...props
}: PillButtonProps): ReactElement {
    return (
        <button
            type={type}
            className={pillButtonClassName({ tone, size, className })}
            {...props}
        />
    );
}
