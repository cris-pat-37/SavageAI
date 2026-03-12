import * as React from "react";
import { cn } from "@/lib/utils.js";

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-9 w-full rounded-md border border-white/15 bg-black/30 px-3 py-1 text-sm text-white placeholder:text-white/40 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/15",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };

