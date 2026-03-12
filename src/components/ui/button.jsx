import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils.js";

const Button = React.forwardRef(
  (
    { className, variant = "default", size = "md", asChild = false, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20 disabled:pointer-events-none disabled:opacity-50",
          variant === "default" &&
            "bg-white/10 text-white hover:bg-white/15 border border-white/15",
          variant === "ghost" && "hover:bg-white/10 text-white",
          size === "sm" && "h-8 px-3",
          size === "md" && "h-9 px-4",
          size === "lg" && "h-10 px-5",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };

