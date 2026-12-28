import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import {
  useAnchoredPosition,
  useEscapeKey,
  usePresence,
} from "../lib/hooks";
import { Portal } from "../lib/Portal";
import { Kbd } from "./Kbd";

export interface TooltipProps {
  /** Short description shown on hover/focus. Does not replace the trigger's accessible name. */
  content: ReactNode;
  /**
   * Trigger element. It must already have an accessible name (visible text or
   * `aria-label`); the tooltip is only an additional description.
   */
  children: ReactNode;
  shortcut?: string;
  delay?: number;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
  disabled?: boolean;
}

/**
 * Attaches a tooltip description to a trigger while it is open. The tooltip
 * content is supplementary and never supplies the trigger's accessible name:
 * icon-only triggers must pass `aria-label` (or render visible text).
 */
export function Tooltip({
  content,
  children,
  shortcut,
  delay = 300,
  side = "top",
  className,
  disabled = false,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const { mounted, state } = usePresence(open);
  const style = useAnchoredPosition(mounted, anchorRef, floatingRef, {
    placement: side,
    offset: 6,
  });

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const show = (immediate = false) => {
    if (disabled) return;
    clearTimer();
    if (immediate || delay <= 0) {
      setOpen(true);
    } else {
      timerRef.current = window.setTimeout(() => setOpen(true), delay);
    }
  };

  const hide = () => {
    clearTimer();
    setOpen(false);
  };

  useEffect(() => clearTimer, []);
  useEscapeKey(open, hide);

  const trigger = isValidElement<{ "aria-describedby"?: string }>(children)
    ? cloneElement(children, {
        "aria-describedby":
          [children.props["aria-describedby"], open ? tooltipId : undefined]
            .filter(Boolean)
            .join(" ") || undefined,
      })
    : children;

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex"
        onMouseEnter={() => show(false)}
        onMouseLeave={hide}
        onFocus={() => show(true)}
        onBlur={hide}
      >
        {trigger}
      </span>
      {mounted ? (
        <Portal>
          <div
            ref={floatingRef}
            id={tooltipId}
            role="tooltip"
            data-state={state}
            style={style}
            className={cn(
              "mg-float pointer-events-none z-[80] inline-flex max-w-mg-260 items-center gap-1.5 rounded-control bg-mg-primary px-2 py-1 text-mg-sm leading-4 text-mg-primary-fg shadow-mg-xs",
              className,
            )}
          >
            <span>{content}</span>
            {shortcut ? <Kbd tone="inverse">{shortcut}</Kbd> : null}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
