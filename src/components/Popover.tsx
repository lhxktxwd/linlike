import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "../lib/cn";
import {
  useAnchoredPosition,
  useClickOutside,
  useEscapeKey,
  usePresence,
  type Placement,
} from "../lib/hooks";
import { Portal } from "../lib/Portal";

type TriggerProps = {
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  "aria-expanded"?: boolean;
  "aria-haspopup"?: "dialog";
  "aria-controls"?: string;
  ref?: Ref<HTMLElement>;
};

export interface PopoverProps {
  /** Must be a focusable element with its own `focus-visible` ring (e.g. a Button). */
  trigger: ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  offset?: number;
  matchWidth?: boolean;
  className?: string;
  contentClassName?: string;
  ariaLabel?: string;
  closeOnOutsideClick?: boolean;
}

export function Popover({
  trigger,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  offset = 6,
  matchWidth = false,
  className,
  contentClassName,
  ariaLabel = "Popover",
  closeOnOutsideClick = true,
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const anchorRef = useRef<HTMLSpanElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const contentId = useId();
  const { mounted, state } = usePresence(open);
  const style = useAnchoredPosition(mounted, anchorRef, floatingRef, {
    placement,
    offset,
    matchWidth,
  });

  useEscapeKey(open, () => {
    setOpen(false);
    anchorRef.current?.querySelector<HTMLElement>("button,a,[tabindex]")?.focus();
  });
  useClickOutside(
    open && closeOnOutsideClick,
    () => setOpen(false),
    anchorRef,
    floatingRef,
  );

  const triggerElement = isValidElement<TriggerProps>(trigger)
    ? cloneElement(trigger as ReactElement<TriggerProps>, {
        "aria-expanded": open,
        "aria-haspopup": "dialog",
        "aria-controls": open ? contentId : undefined,
        onClick: (event: MouseEvent<HTMLElement>) => {
          trigger.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen(!open);
        },
      })
    : trigger;

  const close = () => {
    setOpen(false);
    anchorRef.current?.querySelector<HTMLElement>("button,a,[tabindex]")?.focus();
  };

  return (
    <>
      <span ref={anchorRef} className={cn("inline-flex", className)}>
        {triggerElement}
      </span>
      {mounted ? (
        <Portal>
          <div
            ref={floatingRef}
            id={contentId}
            role="dialog"
            aria-label={ariaLabel}
            data-state={state}
            style={style}
            className={cn(
              "mg-float rounded-control-lg bg-mg-surface p-1.5 text-mg-ink shadow-mg-pod",
              contentClassName,
            )}
          >
            {typeof children === "function" ? children(close) : children}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
