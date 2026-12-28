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
  footer?: ReactNode;
  children: ReactNode;
  width?: number;
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  bodyClassName?: string;
  overlayClassName?: string;
  closeLabel?: string;
}

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    open,
    onOpenChange,
    title,
    description,
    entityId,
    footer,
    children,
    width = 460,
    closeOnOverlayClick = true,
    showCloseButton = true,
    initialFocusRef,
    bodyClassName,
    overlayClassName,
    closeLabel = "Close drawer",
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

  return (
    <Portal>
      <div
        className={cn(
          "mg-overlay fixed inset-0 z-[60] bg-mg-overlay",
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
          "mg-drawer-panel fixed inset-y-0 right-0 z-[61] flex max-w-full flex-col border-l border-mg-line-default bg-mg-surface text-mg-ink shadow-mg-drawer focus:outline-none",
          className,
        )}
        {...props}
      >
        <header className="flex h-topbar shrink-0 items-center justify-between gap-3 border-b border-mg-line px-4">
          <div className="min-w-0">
            {entityId ? (
              <p className="truncate font-mono text-[11px] leading-4 tabular-nums text-mg-ink-3">
                {entityId}
              </p>
            ) : null}
            {title ? (
              <h2
                id={titleId}
                className="truncate text-[14px] font-semibold leading-5 text-mg-ink"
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
              className="mg-transition flex size-7 shrink-0 items-center justify-center rounded-control text-mg-ink-3 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
            >
              <X size={15} strokeWidth={1.6} aria-hidden="true" />
            </button>
          ) : null}
        </header>
        {description ? (
          <p
            id={descriptionId}
            className="shrink-0 border-b border-mg-line px-4 py-2 text-[12px] leading-4 text-mg-ink-3"
          >
            {description}
          </p>
        ) : null}
        <div className={cn("min-h-0 flex-1 overflow-y-auto px-4 py-3", bodyClassName)}>
          {children}
        </div>
        {footer ? (
          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-mg-line px-4 py-3">
            {footer}
          </footer>
        ) : null}
      </div>
    </Portal>
  );
});
