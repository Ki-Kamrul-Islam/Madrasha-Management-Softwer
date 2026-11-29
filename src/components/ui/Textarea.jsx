import { forwardRef } from "react";
import { cn } from "../../utils/cn.js";

const Textarea = forwardRef(function Textarea(
    { className, rows = 3, ...props },
    ref,
) {
    return (
        <textarea
            ref={ref}
            rows={rows}
            className={cn(
                "w-full rounded-control border border-border bg-input px-3 py-2 text-sm text-text-primary placeholder:text-muted",
                className,
            )}
            {...props}
        />
    );
});

export default Textarea;
