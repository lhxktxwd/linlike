import { Search } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Input } from "./Input";

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface FilterViewOption {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
  filters: FilterOption[];
  activeFilter?: string;
  onFilterChange?: (id: string) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  views?: FilterViewOption[];
  activeView?: string;
  onViewChange?: (id: string) => void;
  actions?: ReactNode;
  filtersLabel?: string;
}

export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(
  function FilterBar(
    {
      className,
      filters,
      activeFilter,
      onFilterChange,
      searchValue,
      onSearchChange,
      searchPlaceholder = "Search…",
      views,
      activeView,
      onViewChange,
      actions,
      filtersLabel = "Filters",
      ...props
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cn(
          "flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-mg-line px-4 py-2",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-1.5" role="group" aria-label={filtersLabel}>
          {filters.map((filter) => {
            const active = filter.id === activeFilter;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange?.(filter.id)}
                className={cn(
                  "mg-transition inline-flex h-6 items-center gap-1.5 rounded-pill border px-2.5 text-[12px] leading-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-1 focus-visible:ring-offset-mg-surface",
                  active
                    ? "border-mg-primary bg-mg-primary font-medium text-mg-primary-fg hover:border-mg-primary-hover hover:bg-mg-primary-hover active:bg-mg-primary"
                    : "border-mg-line-default bg-mg-surface text-mg-ink-2 hover:border-mg-line-strong hover:bg-mg-surface-subtle hover:text-mg-ink active:bg-mg-shell-hover",
                )}
              >
                <span>{filter.label}</span>
                {filter.count !== undefined ? (
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      active ? "text-mg-primary-fg/70" : "text-mg-ink-3",
                    )}
                  >
                    {filter.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          {onSearchChange ? (
            <Input
              aria-label="Search"
              inputSize="sm"
              value={searchValue ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              leading={<Search size={14} strokeWidth={1.6} aria-hidden="true" />}
              wrapperClassName="w-[188px]"
            />
          ) : null}
          {views && views.length > 0 ? (
            <div
              role="group"
              aria-label="View"
              className="inline-flex h-control-sm items-center rounded-control border border-mg-line bg-mg-surface-subtle p-0.5"
            >
              {views.map((view) => {
                const active = view.id === activeView;
                return (
                  <button
                    key={view.id}
                    type="button"
                    aria-label={view.label}
                    aria-pressed={active}
                    title={view.label}
                    onClick={() => onViewChange?.(view.id)}
                    className={cn(
                      "mg-transition inline-flex h-6 items-center justify-center gap-1 rounded-[5px] px-2 text-[12px]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus",
                      active
                        ? "bg-mg-surface font-medium text-mg-ink shadow-mg-xs"
                        : "text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
                    )}
                  >
                    {view.icon}
                    {view.icon ? <span className="sr-only">{view.label}</span> : view.label}
                  </button>
                );
              })}
            </div>
          ) : null}
          {actions}
        </div>
      </div>
    );
  },
);
