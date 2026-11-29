import { forwardRef } from "react";
import { cn } from "../../utils/cn.js";

const Select = forwardRef(function Select(
    { className, children, ...props },
    ref,
) {
    return (
        <select
            ref={ref}
            className={cn(
                "h-10 w-full rounded-control border border-border bg-input px-3 text-sm text-text-primary",
                className,
            )}
            {...props}
        >
            {children}
        </select>
    );
});

export default Select;
