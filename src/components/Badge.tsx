import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";
import type { StatusTone } from "./StatusDot";

const toneDot: Record<StatusTone, string> = {
  ok: "bg-mg-ok",
  warn: "bg-mg-warn",
  info: "bg-mg-info",
  err: "bg-mg-err",
  neutral: "bg-mg-ink-3",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  variant?: "soft" | "plain";
  dot?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, tone = "neutral", variant = "soft", dot, children, ...props },
  ref,
) {
  const showDot = dot ?? tone !== "neutral";
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-control text-[12px] font-medium leading-none text-mg-ink-2",
        variant === "soft" && "border border-mg-line bg-mg-shell px-1.5",
        variant === "plain" && "bg-transparent px-0",
        className,
      )}
      {...props}
    >
      {showDot ? (
        <span
          aria-hidden="true"
          className={cn("inline-block size-1.5 shrink-0 rounded-pill", toneDot[tone])}
        />
      ) : null}
      {children}
    </span>
  );
});
