import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export type StatusTone = "ok" | "warn" | "info" | "err" | "neutral";

const toneDot: Record<StatusTone, string> = {
  ok: "bg-mg-ok",
  warn: "bg-mg-warn",
  info: "bg-mg-info",
  err: "bg-mg-err",
  neutral: "bg-mg-ink-3",
};

export function statusDotClass(tone: StatusTone = "neutral"): string {
  return toneDot[tone];
}

export interface StatusDotProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  label?: ReactNode;
  pulse?: boolean;
}

export const StatusDot = forwardRef<HTMLSpanElement, StatusDotProps>(
  function StatusDot(
    { className, tone = "neutral", label, pulse = false, ...props },
    ref,
  ) {
    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center gap-1.5 text-mg-sm leading-none text-mg-ink-2", className)}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-1.5 shrink-0 rounded-pill",
            toneDot[tone],
            pulse && "animate-pulse",
          )}
        />
        {label ? <span>{label}</span> : null}
      </span>
    );
  },
);
