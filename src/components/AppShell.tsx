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
            "mg-transition relative flex size-control items-center justify-center rounded-[7px]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-1 focus-visible:ring-offset-mg-shell",
            "disabled:pointer-events-none disabled:opacity-45",
            active
              ? "bg-mg-surface text-mg-ink shadow-mg-xs"
              : "bg-transparent text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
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
          "flex w-rail shrink-0 flex-col items-center justify-between py-2",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col items-center gap-2">
          <div
            aria-hidden="true"
            className="mb-2 flex size-6 items-center justify-center rounded-[7px] bg-mg-primary font-mono text-[11px] font-semibold text-mg-primary-fg"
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
      className={cn("flex w-sidebar shrink-0 flex-col py-2", className)}
      {...props}
    >
      <div className="mb-3 flex h-7 items-center justify-between px-2">
        <span className="truncate px-1 text-[13px] font-semibold text-mg-ink">{title}</span>
        {collapsible ? (
          <button
            type="button"
            aria-label="Collapse sidebar"
            onClick={() => setCollapsed(true)}
            className="mg-transition flex size-7 items-center justify-center rounded-control text-mg-ink-3 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
          >
            <PanelLeftClose size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-2">
        {groups.map((group, groupIndex) => (
          <div key={group.id ?? `${groupIndex}-${group.label ?? "group"}`}>
            {group.label ? (
              <p className="mb-1 px-2 text-[11px] font-medium uppercase tracking-[0.05em] text-mg-ink-3">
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
                      "mg-transition flex h-7 items-center gap-2 rounded-control px-2 text-left text-[13px]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-1 focus-visible:ring-offset-mg-shell",
                      "disabled:pointer-events-none disabled:opacity-45",
                      active
                        ? "bg-mg-surface font-medium text-mg-ink shadow-mg-xs"
                        : "text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
                    )}
                  >
                    {item.icon ? (
                      <span className="flex size-4 shrink-0 items-center justify-center text-current">
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <span className="font-mono text-[11px] tabular-nums text-mg-ink-3">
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
      {footer ? <div className="mt-3 border-t border-mg-line px-2 pt-2">{footer}</div> : null}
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
          "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-canvas border border-mg-line bg-mg-surface",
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
          "flex h-screen min-h-[420px] w-full bg-mg-shell p-[6px] pl-0 text-mg-ink",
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
