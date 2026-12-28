import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  tone?: "default" | "inverse";
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { className, tone = "default", ...props },
  ref,
) {
  return (
    <kbd
      ref={ref}
      className={cn(
        "inline-flex h-mg-18 min-w-mg-18 select-none items-center justify-center rounded-mg-xs border px-1.5 font-mono text-mg-xs leading-none tabular-nums",
        tone === "default" &&
          "border-mg-line-default bg-mg-surface-subtle text-mg-ink-2",
        tone === "inverse" &&
          "border-mg-line-strong bg-mg-primary-hover text-mg-primary-fg",
        className,
      )}
      {...props}
    />
  );
});
