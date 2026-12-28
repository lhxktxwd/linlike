import { ChevronRight } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface BreadcrumbItem {
  label: ReactNode;
  onClick?: () => void;
  href?: string;
  current?: boolean;
}

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  breadcrumbs?: BreadcrumbItem[];
  title?: ReactNode;
  actions?: ReactNode;
  leading?: ReactNode;
}

export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(
  function PageHeader(
    { className, breadcrumbs, title, actions, leading, ...props },
    ref,
  ) {
    return (
      <header
        ref={ref}
        className={cn(
          "flex h-topbar shrink-0 items-center justify-between gap-3 border-b border-mg-line px-4",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 items-center gap-2">
          {leading ? <span className="flex shrink-0 items-center">{leading}</span> : null}
          {breadcrumbs && breadcrumbs.length > 0 ? (
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
              {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1 || item.current;
                return (
                  <span key={index} className="flex min-w-0 items-center gap-1">
                    {index > 0 ? (
                      <ChevronRight
                        size={12}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="shrink-0 text-mg-ink-3"
                      />
                    ) : null}
                    {item.href && !isLast ? (
                      <a
                        href={item.href}
                        onClick={item.onClick}
                        className="truncate rounded-mg-xs text-mg-sm-plus text-mg-ink-2 hover:text-mg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
                      >
                        {item.label}
                      </a>
                    ) : item.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={item.onClick}
                        className="mg-transition truncate rounded-mg-xs text-mg-sm-plus text-mg-ink-2 hover:text-mg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
                      >
                        {item.label}
                      </button>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={cn(
                          "truncate text-mg-sm-plus",
                          isLast ? "font-medium text-mg-ink" : "text-mg-ink-2",
                        )}
                      >
                        {item.label}
                      </span>
                    )}
                  </span>
                );
              })}
            </nav>
          ) : title ? (
            <span className="truncate text-mg-sm-plus font-medium text-mg-ink">{title}</span>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
      </header>
    );
  },
);
