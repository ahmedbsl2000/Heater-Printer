import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60",
          variant === "default" && "bg-brand-600 text-white hover:bg-brand-700",
          variant === "outline" && "border border-[var(--border)] bg-[var(--card)] hover:border-brand-500",
          variant === "ghost" && "hover:bg-slate-100 dark:hover:bg-white/5",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
