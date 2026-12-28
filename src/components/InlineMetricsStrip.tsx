import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface InlineMetricItem {
  label: ReactNode;
  value: ReactNode;
  suffix?: ReactNode;
  icon?: ReactNode;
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
          "flex h-11 shrink-0 items-center overflow-x-auto border-b border-mg-line px-1",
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
              <span className="flex size-4 items-center justify-center text-mg-ink-3">
                {item.icon}
              </span>
            ) : null}
            <span className="text-[12px] text-mg-ink-3">{item.label}</span>
            <span className="font-mono text-[13px] font-medium tabular-nums text-mg-ink">
              {item.value}
            </span>
            {item.suffix ? (
              <span className="text-[12px] text-mg-ink-3">{item.suffix}</span>
            ) : null}
          </div>
        ))}
      </div>
    );
  },
);
