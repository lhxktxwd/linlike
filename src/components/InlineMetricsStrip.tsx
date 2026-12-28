import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { statusDotClass, type StatusTone } from "./StatusDot";

export interface InlineMetricItem {
  label: ReactNode;
  value: ReactNode;
  suffix?: ReactNode;
  icon?: ReactNode;
  tone?: StatusTone;
}

export interface InlineMetricsStripProps extends HTMLAttributes<HTMLDivElement> {
  items: InlineMetricItem[];
  ariaLabel?: string;
}

export const InlineMetricsStrip = forwardRef<HTMLDivElement, InlineMetricsStripProps>(
  function InlineMetricsStrip(
    { className, items, ariaLabel = "Key metrics", ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="list"
        aria-label={ariaLabel}
        className={cn(
          "flex min-h-9 shrink-0 items-center overflow-x-auto border-b border-mg-line bg-mg-surface-subtle px-1 py-1.5",
          className,
        )}
        {...props}
      >
        {items.map((item, index) => (
          <div
            key={index}
            role="listitem"
            className="flex h-6 shrink-0 items-center gap-2 border-r border-mg-line px-3 last:border-r-0"
          >
            {item.icon ? (
              <span className="flex size-4 items-center justify-center text-mg-ink-muted">
                {item.icon}
              </span>
            ) : null}
            {item.tone ? (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block size-1.5 shrink-0 rounded-pill",
                  statusDotClass(item.tone),
                )}
              />
            ) : null}
            <span className="text-mg-sm text-mg-ink-muted">{item.label}</span>
            <span className="font-mono text-mg-sm font-semibold tabular-nums text-mg-ink">
              {item.value}
            </span>
            {item.suffix ? (
              <span className="text-mg-sm text-mg-ink-muted">{item.suffix}</span>
            ) : null}
          </div>
        ))}
      </div>
    );
  },
);
