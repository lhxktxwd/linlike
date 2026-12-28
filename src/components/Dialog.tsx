import { AlertTriangle, X } from "lucide-react";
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

export interface DialogProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "danger";
  size?: "sm" | "md" | "lg";
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  overlayClassName?: string;
}

const sizeClass = {
  sm: "max-w-[360px]",
  md: "max-w-[440px]",
  lg: "max-w-[540px]",
} as const;

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    tone = "default",
    size = "md",
    closeOnOverlayClick = true,
    showCloseButton = true,
    initialFocusRef,
    overlayClassName,
    className,
    ...props
  },
  ref,
) {
  const { mounted, state } = usePresence(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEscapeKey(open, () => onOpenChange(false));
  useLockBodyScroll(open);
  useFocusTrap(open, panelRef, initialFocusRef);

  if (!mounted) return null;

  return (
    <Portal>
      <div
        className={cn(
          "mg-overlay fixed inset-0 z-[80] flex items-center justify-center bg-mg-overlay p-4",
          overlayClassName,
        )}
        data-state={state}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && closeOnOverlayClick) {
            onOpenChange(false);
          }
        }}
      >
        <div
          ref={(node) => {
            panelRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
          tabIndex={-1}
          data-state={state}
          className={cn(
            "mg-float w-full rounded-float border border-mg-line bg-mg-surface text-mg-ink shadow-mg-pod focus:outline-none",
            sizeClass[size],
            className,
          )}
          {...props}
        >
          <div className="flex items-start gap-3 px-4 pb-2 pt-4">
            {tone === "danger" ? (
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-control bg-mg-err-bg text-mg-err">
                <AlertTriangle size={15} strokeWidth={1.6} aria-hidden="true" />
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-[14px] font-semibold leading-5 text-mg-ink">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="mt-1 text-[13px] leading-5 text-mg-ink-2">
                  {description}
                </p>
              ) : null}
            </div>
            {showCloseButton ? (
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => onOpenChange(false)}
                className="mg-transition -mr-1 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-control text-mg-ink-3 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
              >
                <X size={15} strokeWidth={1.6} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          {children ? (
            <div className="px-4 pb-3 text-[13px] text-mg-ink-2">{children}</div>
          ) : null}
          {footer ? (
            <div className="flex items-center justify-end gap-2 border-t border-mg-line px-4 py-3">
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </Portal>
  );
});
