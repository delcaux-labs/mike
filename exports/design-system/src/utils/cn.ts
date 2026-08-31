import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class names with clsx and merges Tailwind classes conflict-free.
 */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}
