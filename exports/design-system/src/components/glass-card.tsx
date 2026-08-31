import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn";
import { GLASS_CARD_SURFACE_CLASS } from "../tokens/surface";

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    className?: string;
}

/**
 * Standard container card with liquid-glass flat surface and backdrop blur.
 */
export function GlassCard({ children, className, ...props }: GlassCardProps) {
    return (
        <div className={cn(GLASS_CARD_SURFACE_CLASS, className)} {...props}>
            {children}
        </div>
    );
}

export { GLASS_CARD_SURFACE_CLASS };
