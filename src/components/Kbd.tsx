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
        "inline-flex h-[18px] min-w-[18px] select-none items-center justify-center rounded-[4px] border px-1.5 font-mono text-[11px] leading-none tabular-nums",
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
