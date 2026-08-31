import {
    forwardRef,
    type HTMLAttributes,
    type InputHTMLAttributes,
    type ReactNode,
} from "react";
import { cn } from "../utils/cn";
import { LIQUID_GLASS_SUBTLE_CLASS } from "../tokens/surface";

const FOCUS_RING_CLASS =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-2";

export const FORM_CONTROL_GLASS_CLASS =
    `w-full rounded-xl px-3 text-sm text-gray-700 ${LIQUID_GLASS_SUBTLE_CLASS} outline-none placeholder:text-gray-400 backdrop-blur-xl transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING_CLASS}`;

export type FormTextInputVariant = "glass" | "minimal";

export type FormTextInputProps = InputHTMLAttributes<HTMLInputElement> & {
    variant?: FormTextInputVariant;
};

const variantClasses: Record<FormTextInputVariant, string> = {
    glass: cn("h-10", FORM_CONTROL_GLASS_CLASS),
    minimal: cn(
        "w-full rounded bg-transparent font-serif text-2xl text-gray-800 outline-none placeholder:text-gray-300 disabled:cursor-not-allowed disabled:text-gray-400",
        FOCUS_RING_CLASS,
    ),
};

export const FormTextInput = forwardRef<HTMLInputElement, FormTextInputProps>(
    ({ className, variant = "glass", ...props }, ref) => (
        <input
            ref={ref}
            className={cn(variantClasses[variant], className)}
            {...props}
        />
    ),
);

FormTextInput.displayName = "FormTextInput";

export type FieldLabelProps = Omit<HTMLAttributes<HTMLElement>, "className"> & {
    children: ReactNode;
    as?: "label" | "p" | "span";
    htmlFor?: string;
    className?: string;
};

export function FieldLabel({
    as = "label",
    children,
    htmlFor,
    className,
    ...props
}: FieldLabelProps) {
    const classes = cn("mb-2 block text-sm font-medium text-gray-700", className);

    if (as === "p")
        return (
            <p className={classes} {...props}>
                {children}
            </p>
        );
    if (as === "span")
        return (
            <span className={classes} {...props}>
                {children}
            </span>
        );

    return (
        <label className={classes} htmlFor={htmlFor} {...props}>
            {children}
        </label>
    );
}
