import { X } from "lucide-react";
import {
  forwardRef,
  useId,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "../lib/cn";
import {
  useEscapeKey,
  useFocusTrap,
  useLockBodyScroll,
  usePresence,
} from "../lib/hooks";
import { Portal } from "../lib/Portal";

export interface DrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Monospace identifier shown above the title, e.g. `WRK-2048`. */
  entityId?: ReactNode;
  /** Optional status indicator rendered next to the entity ID in the header. */
  status?: ReactNode;
  footer?: ReactNode;
  footerStart?: ReactNode;
  children: ReactNode;
  width?: number;
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  bodyClassName?: string;
  overlayClassName?: string;
  closeLabel?: string;
  /**
   * `viewport` slides over the whole app with a dimmed backdrop.
   * `canvas` docks inside the inset canvas (no backdrop), matching the touchstone.
   */
  surface?: "viewport" | "canvas";
}

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    open,
    onOpenChange,
    title,
    description,
    entityId,
    status,
    footer,
    footerStart,
    children,
    width = 460,
    closeOnOverlayClick = true,
    showCloseButton = true,
    initialFocusRef,
    bodyClassName,
    overlayClassName,
    closeLabel = "Close drawer",
    surface = "viewport",
    className,
    ...props
  },
  ref,
) {
  const { mounted, state } = usePresence(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const clampedWidth = Math.min(480, Math.max(420, width));

  useEscapeKey(open, () => onOpenChange(false));
  useLockBodyScroll(open);
  useFocusTrap(open, panelRef, initialFocusRef);

  if (!mounted) return null;

  const content = (
    <>
      {surface === "viewport" ? (
        <div
          className={cn(
            "mg-overlay fixed inset-0 z-[var(--z-mg-drawer-overlay)] bg-mg-overlay",
            overlayClassName,
          )}
          data-state={state}
          aria-hidden="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && closeOnOverlayClick) {
              onOpenChange(false);
            }
          }}
        />
      ) : null}
      <div
        ref={(node) => {
          panelRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        data-state={state}
        style={{ width: clampedWidth }}
        className={cn(
          "mg-drawer-panel z-[var(--z-mg-drawer)] flex max-w-full flex-col border-l border-mg-line-default bg-mg-surface text-mg-ink shadow-mg-drawer focus:outline-none",
          surface === "viewport"
            ? "fixed inset-y-0 right-0"
            : "absolute inset-y-0 right-0 rounded-r-canvas",
          className,
        )}
        {...props}
      >
        <header className="flex h-topbar shrink-0 items-center justify-between gap-3 border-b border-mg-line px-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {entityId ? (
              <span className="shrink-0 whitespace-nowrap font-mono text-mg-sm leading-[1.5] tabular-nums text-mg-ink-muted">
                {entityId}
              </span>
            ) : null}
            {status ? (
              <span className="flex min-w-0 items-center overflow-hidden">{status}</span>
            ) : null}
            {!entityId && title ? (
              <h2
                id={titleId}
                className="truncate text-mg-md font-semibold leading-5 text-mg-ink"
              >
                {title}
              </h2>
            ) : null}
          </div>
          {showCloseButton ? (
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => onOpenChange(false)}
              className="mg-transition flex size-7 shrink-0 items-center justify-center rounded-control text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
            >
              <X size={14} strokeWidth={1.6} aria-hidden="true" />
            </button>
          ) : null}
        </header>
        {description ? (
          <p
            id={descriptionId}
            className="shrink-0 border-b border-mg-line px-4 py-2 text-mg-sm leading-4 text-mg-ink-muted"
          >
            {description}
          </p>
        ) : null}
        <div className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-4", bodyClassName)}>
          {entityId && title ? (
            <h2
              id={titleId}
              className="mb-3.5 text-mg-lg font-semibold leading-6 tracking-[-0.02em] text-mg-ink"
            >
              {title}
            </h2>
          ) : null}
          {children}
        </div>
        {footer ? (
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-mg-line bg-mg-surface-subtle px-3.5 py-2.5">
            <div className="min-w-0 flex-1 text-mg-xs-plus leading-4 text-mg-ink-muted">
              {footerStart}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">{footer}</div>
          </footer>
        ) : null}
      </div>
    </>
  );

  return surface === "canvas" ? content : <Portal>{content}</Portal>;
});
