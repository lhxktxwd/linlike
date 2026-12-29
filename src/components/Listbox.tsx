import { Check } from "lucide-react";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { cn } from "../lib/cn";
import { useAnchoredPosition, usePresence } from "../lib/hooks";
import { Portal } from "../lib/Portal";

export function useListboxPopover<T extends HTMLElement>(
  open: boolean,
  anchorRef: RefObject<T | null>,
  floatingRef: RefObject<HTMLDivElement | null>,
  options: { onAnchorOutOfView?: () => void } = {},
) {
  const { mounted, state } = usePresence(open);
  const style = useAnchoredPosition(mounted, anchorRef, floatingRef, {
    placement: "bottom-start",
    offset: 4,
    matchWidth: true,
    onAnchorOutOfView: options.onAnchorOutOfView,
  });

  return { mounted, state, style };
}

export function ListboxSurface({
  floatingRef,
  state,
  style,
  children,
}: {
  floatingRef: RefObject<HTMLDivElement | null>;
  state: "open" | "closed";
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <Portal>
      <div
        ref={floatingRef}
        data-state={state}
        style={style}
        className="mg-float rounded-control-lg bg-mg-surface shadow-mg-pod"
      >
        {children}
      </div>
    </Portal>
  );
}

export function ListboxPanel({
  listRef,
  id,
  label,
  labelledBy,
  children,
}: {
  listRef: RefObject<HTMLDivElement | null>;
  id: string;
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={listRef}
      id={id}
      role="listbox"
      aria-label={label}
      aria-labelledby={labelledBy}
      className="max-h-mg-240 overflow-y-auto p-1"
    >
      {children}
    </div>
  );
}

export function ListboxOption({
  id,
  index,
  label,
  description,
  selected,
  active,
  disabled = false,
  onActivate,
  onSelect,
}: {
  id: string;
  index: number;
  label: ReactNode;
  description?: ReactNode;
  selected: boolean;
  active: boolean;
  disabled?: boolean;
  onActivate: () => void;
  onSelect: () => void;
}) {
  return (
    <div
      id={id}
      data-option-index={index}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      onMouseEnter={() => !disabled && onActivate()}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
      className={cn(
        "mg-transition flex min-h-7 cursor-pointer items-center gap-2 rounded-control px-2 py-1 text-mg-base",
        active ? "bg-mg-shell-hover" : "bg-transparent",
        disabled ? "cursor-not-allowed opacity-45" : "text-mg-ink",
        selected && "font-medium",
      )}
    >
      <span className="flex w-3.5 shrink-0 items-center justify-center text-mg-ink">
        {selected ? (
          <Check size={13} strokeWidth={1.8} aria-hidden="true" />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{label}</span>
        {description ? (
          <span className="truncate text-mg-sm leading-4 text-mg-ink-muted">
            {description}
          </span>
        ) : null}
      </span>
    </div>
  );
}
