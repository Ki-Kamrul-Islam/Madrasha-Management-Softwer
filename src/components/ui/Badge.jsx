import { cn } from "../../utils/cn.js";

const variants = {
    success: "bg-success/15 text-success",
    danger: "bg-danger/15 text-danger",
    neutral: "bg-border/60 text-text-secondary",
};

export default function Badge({ variant = "neutral", className, ...props }) {
    return (
        <span
            className={cn(
                "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                variants[variant],
                className,
            )}
            {...props}
        />
    );
}
