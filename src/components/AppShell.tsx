import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

export interface IconRailItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface IconRailProps
  extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  brand?: ReactNode;
  items: IconRailItem[];
  footer?: IconRailItem[];
  activeId?: string;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
}

export const IconRail = forwardRef<HTMLElement, IconRailProps>(
  function IconRail(
    {
      className,
      brand = "M",
      items,
      footer = [],
      activeId,
      onSelect,
      ariaLabel = "Primary navigation",
      ...props
    },
    ref,
  ) {
    const renderItem = (item: IconRailItem) => {
      const active = item.id === activeId;
      return (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          title={item.label}
          disabled={item.disabled}
          onClick={() => onSelect?.(item.id)}
          className={cn(
            "mg-transition relative flex size-control items-center justify-center rounded-mg-brand",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-1 focus-visible:ring-offset-mg-shell",
            "disabled:pointer-events-none disabled:opacity-45",
            active
              ? "bg-mg-surface text-mg-ink shadow-mg-xs ring-1 ring-mg-line"
              : "bg-transparent text-mg-ink-muted hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
          )}
        >
          {item.icon}
          {item.badge ? (
            <span className="absolute -right-0.5 -top-0.5">{item.badge}</span>
          ) : null}
        </button>
      );
    };

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cn(
          "flex w-rail shrink-0 flex-col items-center justify-between border-r border-mg-line pb-2.5 pr-0.5 pt-2",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col items-center gap-1">
          <div
            aria-hidden="true"
            className="mb-2.5 flex size-6 items-center justify-center rounded-mg-brand bg-mg-primary font-mono text-mg-xs font-semibold tabular-nums text-mg-primary-fg"
          >
            {brand}
          </div>
          <div className="flex flex-col items-center gap-1">{items.map(renderItem)}</div>
        </div>
        {footer.length > 0 ? (
          <div className="flex flex-col items-center gap-1">{footer.map(renderItem)}</div>
        ) : null}
      </nav>
    );
  },
);

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SidebarNavGroup {
  id?: string;
  label?: string;
  items: SidebarNavItem[];
}

export interface SidebarProps
  extends Omit<HTMLAttributes<HTMLElement>, "onSelect" | "title"> {
  groups: SidebarNavGroup[];
  activeId?: string;
  onSelect?: (id: string) => void;
  title?: ReactNode;
  footer?: ReactNode;
  collapsible?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  ariaLabel?: string;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    className,
    groups,
    activeId,
    onSelect,
    title = "Workspace",
    footer,
    collapsible = true,
    collapsed,
    onCollapsedChange,
    ariaLabel = "Workspace navigation",
    ...props
  },
  ref,
) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = collapsed ?? internalCollapsed;
  const setCollapsed = (next: boolean) => {
    if (collapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  if (isCollapsed) {
    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cn("flex w-9 shrink-0 flex-col items-center py-2", className)}
        {...props}
      >
        <button
          type="button"
          aria-label="Expand sidebar"
          onClick={() => setCollapsed(false)}
          className="mg-transition flex size-7 items-center justify-center rounded-control text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
        >
          <PanelLeftOpen size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </nav>
    );
  }

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={cn("flex w-sidebar shrink-0 flex-col px-2 pb-2.5 pt-2", className)}
      {...props}
    >
      <div className="mb-2.5 flex items-center justify-between px-1.5 pb-2.5 pt-0.5">
        <span className="truncate text-mg-base font-semibold tracking-[-0.01em] text-mg-ink">
          {title}
        </span>
        {collapsible ? (
          <button
            type="button"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="mg-transition flex size-6 items-center justify-center rounded-control text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
          >
            <PanelLeftClose size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto p-[3px]">
        {groups.map((group, groupIndex) => (
          <div key={group.id ?? `${groupIndex}-${group.label ?? "group"}`}>
            {group.label ? (
              <p className="mb-2 px-2 text-mg-xs font-medium text-mg-ink-muted">
                {group.label}
              </p>
            ) : null}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    disabled={item.disabled}
                    onClick={() => onSelect?.(item.id)}
                    className={cn(
                      "mg-transition flex h-7 items-center justify-between gap-2 rounded-control px-2 text-left text-mg-sm-plus font-medium",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-1 focus-visible:ring-offset-mg-shell",
                      "disabled:pointer-events-none disabled:opacity-45",
                      active
                        ? "bg-mg-surface text-mg-ink shadow-mg-xs ring-1 ring-mg-line"
                        : "text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      {item.icon ? (
                        <span className="flex size-3.5 shrink-0 items-center justify-center text-current">
                          {item.icon}
                        </span>
                      ) : null}
                      <span className="min-w-0 truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="font-mono text-mg-2xs tabular-nums text-mg-ink-muted">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {footer ? <div className="mt-3 border-t border-mg-line px-1 pt-2">{footer}</div> : null}
    </nav>
  );
});

export interface InsetCanvasProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export const InsetCanvas = forwardRef<HTMLDivElement, InsetCanvasProps>(
  function InsetCanvas({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-canvas border border-mg-line bg-mg-surface",
          "shadow-mg-xs",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  rail?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
  canvasClassName?: string;
}

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  function AppShell({ className, rail, sidebar, children, canvasClassName, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "flex h-screen min-h-mg-420 w-full bg-mg-shell p-mg-6 pl-0 text-mg-ink",
          className,
        )}
        {...props}
      >
        {rail}
        {sidebar}
        <InsetCanvas className={canvasClassName}>{children}</InsetCanvas>
      </div>
    );
  },
);
