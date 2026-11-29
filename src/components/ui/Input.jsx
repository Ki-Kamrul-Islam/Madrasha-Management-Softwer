import { forwardRef } from "react";
import { cn } from "../../utils/cn.js";

const Input = forwardRef(function Input({ className, ...props }, ref) {
    return (
        <input
            ref={ref}
            className={cn(
                "h-10 w-full rounded-control border border-border bg-input px-3 text-sm text-text-primary placeholder:text-muted disabled:opacity-60",
                className,
            )}
            {...props}
        />
    );
});

export default Input;
