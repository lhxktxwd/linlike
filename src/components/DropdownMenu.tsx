import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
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
} from "../lib/hooks";
import { Portal } from "../lib/Portal";
import { Kbd } from "./Kbd";

export interface DropdownMenuItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
}

type TriggerProps = {
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  "aria-expanded"?: boolean;
  "aria-haspopup"?: "menu";
  "aria-controls"?: string;
  ref?: Ref<HTMLElement>;
};

export interface DropdownMenuProps {
  /** Must be a focusable element with its own `focus-visible` ring (e.g. a Button). */
  trigger: ReactNode;
  items: DropdownMenuItem[];
  onSelect?: (id: string) => void;
  align?: "start" | "end";
  className?: string;
  contentClassName?: string;
  ariaLabel?: string;
}

export function DropdownMenu({
  trigger,
  items,
  onSelect,
  align = "end",
  className,
  contentClassName,
  ariaLabel = "Menu",
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) {
      anchorRef.current
        ?.querySelector<HTMLElement>("button,a,[tabindex]")
        ?.focus({ preventScroll: true });
    }
  };
  const { mounted, state } = usePresence(open);
  const style = useAnchoredPosition(mounted, anchorRef, floatingRef, {
    placement: align === "end" ? "bottom-end" : "bottom-start",
    offset: 4,
    onAnchorOutOfView: () => close(false),
  });

  const enabledIndexes = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(enabledIndexes[0] ?? -1);
    const frame = window.requestAnimationFrame(() => {
      floatingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
    // Only reset when opening; item identity is stable for a given menu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEscapeKey(open, () => close(true));
  useClickOutside(open, () => close(false), anchorRef, floatingRef);

  const selectItem = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    onSelect?.(item.id);
    close(true);
  };

  const moveActive = (delta: number) => {
    if (enabledIndexes.length === 0) return;
    const currentPosition = enabledIndexes.indexOf(activeIndex);
    const nextPosition =
      currentPosition < 0
        ? delta > 0
          ? 0
          : enabledIndexes.length - 1
        : (currentPosition + delta + enabledIndexes.length) %
          enabledIndexes.length;
    setActiveIndex(enabledIndexes[nextPosition] ?? -1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(enabledIndexes[0] ?? -1);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(enabledIndexes[enabledIndexes.length - 1] ?? -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const item = items[activeIndex];
      if (item) selectItem(item);
    } else if (event.key === "Tab") {
      close(false);
    }
  };

  const triggerElement = isValidElement<TriggerProps>(trigger)
    ? cloneElement(trigger as ReactElement<TriggerProps>, {
        "aria-expanded": open,
        "aria-haspopup": "menu",
        "aria-controls": open ? menuId : undefined,
        onClick: (event: MouseEvent<HTMLElement>) => {
          trigger.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen((previous) => !previous);
        },
      })
    : trigger;

  return (
    <>
      <span ref={anchorRef} className={cn("inline-flex", className)}>
        {triggerElement}
      </span>
      {mounted ? (
        <Portal>
          <div
            ref={floatingRef}
            id={menuId}
            role="menu"
            aria-label={ariaLabel}
            tabIndex={-1}
            data-state={state}
            style={style}
            onKeyDown={handleKeyDown}
            className={cn(
              "mg-float min-w-mg-176 rounded-control-lg bg-mg-surface p-1 text-mg-ink shadow-mg-pod focus:outline-none",
              contentClassName,
            )}
          >
            {items.map((item, index) => (
              <div key={item.id}>
                {item.separatorBefore ? (
                  <div role="separator" className="my-1 h-px bg-mg-line" />
                ) : null}
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={item.disabled || undefined}
                  data-active={index === activeIndex || undefined}
                  onMouseEnter={() => !item.disabled && setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectItem(item)}
                  className={cn(
                    "mg-transition flex h-7 w-full items-center gap-2 rounded-control px-2 text-left text-mg-base",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-inset",
                    index === activeIndex && !item.disabled && "bg-mg-shell-hover",
                    item.danger
                      ? "text-mg-err"
                      : "text-mg-ink",
                    item.disabled
                      ? "pointer-events-none opacity-45"
                      : "cursor-pointer",
                  )}
                >
                  {item.icon ? (
                    <span className="flex size-4 shrink-0 items-center justify-center">
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.shortcut ? (
                    <Kbd className="h-4 min-w-4 px-1 text-mg-2xs">{item.shortcut}</Kbd>
                  ) : null}
                </button>
              </div>
            ))}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
