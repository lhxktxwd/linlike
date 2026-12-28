import { Check, ChevronDown, Search } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import {
  useAnchoredPosition,
  useClickOutside,
  useEscapeKey,
  useMergedRef,
  usePresence,
} from "../lib/hooks";
import { Portal } from "../lib/Portal";
import { FieldMessage } from "./Field";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  keywords?: string[];
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  size?: "sm" | "md";
  className?: string;
  wrapperClassName?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  leading?: ReactNode;
}

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(
  function Combobox(
    {
      options,
      value,
      defaultValue = "",
      onValueChange,
      placeholder = "Select…",
      searchPlaceholder = "Search…",
      emptyMessage = "No results",
      disabled = false,
      invalid = false,
      error,
      hint,
      size = "md",
      className,
      wrapperClassName,
      id,
      name,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      leading,
    },
    ref,
  ) {
    const generatedId = useId();
    const triggerId = id ?? generatedId;
    const listboxId = `${triggerId}-listbox`;
    const messageId = `${triggerId}-message`;
    const isInvalid = invalid || Boolean(error);
    const describedBy =
      [ariaDescribedBy, error || hint ? messageId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;

    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const selectedValue = value ?? uncontrolled;
    const selectedOption = options.find((option) => option.value === selectedValue);

    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const mergedTriggerRef = useMergedRef(ref, triggerRef);
    const { mounted, state } = usePresence(open);
    const style = useAnchoredPosition(mounted, triggerRef, floatingRef, {
      placement: "bottom-start",
      offset: 4,
      matchWidth: true,
    });

    const filtered = useMemo(() => {
      const needle = query.trim().toLowerCase();
      if (!needle) return options;
      return options.filter((option) => {
        const haystack = [option.label, option.description, ...(option.keywords ?? [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      });
    }, [options, query]);

    useEffect(() => {
      if (!open) return;
      setQuery("");
      const selectedIndex = options.findIndex((option) => option.value === selectedValue);
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }, [open, options, selectedValue]);

    useEffect(() => {
      if (!open) return;
      const frame = window.requestAnimationFrame(() => {
        searchRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }, [open]);

    useEffect(() => {
      if (!open) return;
      const active = listRef.current?.querySelector<HTMLElement>(
        `[data-option-index="${activeIndex}"]`,
      );
      if (active && typeof active.scrollIntoView === "function") {
        active.scrollIntoView({ block: "nearest" });
      }
    }, [activeIndex, open]);

    const close = (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    };

    useEscapeKey(open, () => close(true));
    useClickOutside(open, () => close(false), triggerRef, floatingRef);

    const commit = (option: ComboboxOption) => {
      if (option.disabled) return;
      if (value === undefined) setUncontrolled(option.value);
      onValueChange?.(option.value);
      close(true);
    };

    const moveActive = (delta: number) => {
      if (filtered.length === 0) return;
      let next = activeIndex;
      for (let step = 0; step < filtered.length; step += 1) {
        next = (next + delta + filtered.length) % filtered.length;
        const candidate = filtered[next];
        if (candidate && !candidate.disabled) {
          setActiveIndex(next);
          return;
        }
      }
    };

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveActive(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveActive(-1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        const active = filtered[activeIndex];
        if (active) commit(active);
      } else if (event.key === "Tab") {
        close(false);
      }
    };

    return (
      <div className={cn("w-full", wrapperClassName)}>
        <button
          ref={mergedTriggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          onClick={() => setOpen((previous) => !previous)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
            }
          }}
          className={cn(
            "mg-transition flex w-full items-center justify-between gap-2 rounded-control border border-mg-line-default bg-mg-surface px-2.5 text-left text-mg-base",
            "h-control",
            size === "sm" && "h-control-sm",
            "hover:border-mg-line-strong",
            "focus-visible:border-mg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-line-strong/25",
            "disabled:cursor-not-allowed disabled:border-mg-line disabled:bg-mg-surface-subtle disabled:text-mg-ink-muted",
            isInvalid &&
              "border-mg-err bg-mg-err-bg hover:border-mg-err focus-visible:border-mg-err focus-visible:ring-mg-err/20",
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {leading ? <span className="text-mg-ink-muted">{leading}</span> : null}
            <span
              className={cn(
                "truncate",
                selectedOption ? "text-mg-ink" : "text-mg-ink-muted",
              )}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>
          <ChevronDown
            size={14}
            strokeWidth={1.6}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-mg-ink-muted transition-transform duration-100",
              open && "rotate-180",
            )}
          />
        </button>
        {name ? <input type="hidden" name={name} value={selectedValue} /> : null}
        <FieldMessage id={messageId} invalid={isInvalid} error={error} hint={hint} />

        {mounted ? (
          <Portal>
            <div
              ref={floatingRef}
              data-state={state}
              style={style}
              className="mg-float rounded-control-lg bg-mg-surface shadow-mg-pod"
            >
              <div className="flex h-8 items-center gap-2 border-b border-mg-line px-2.5">
                <Search size={14} strokeWidth={1.6} aria-hidden="true" className="text-mg-ink-muted" />
                <input
                  ref={searchRef}
                  type="text"
                  role="combobox"
                  aria-label="Search options"
                  aria-expanded="true"
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
                  }
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  className="h-full flex-1 bg-transparent text-mg-base text-mg-ink placeholder:text-mg-ink-muted focus:outline-none"
                />
              </div>
              <div
                ref={listRef}
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel ?? "Options"}
                className="max-h-mg-240 overflow-y-auto p-1"
              >
                {filtered.length === 0 ? (
                  <p className="px-2 py-4 text-center text-mg-sm text-mg-ink-muted">
                    {emptyMessage}
                  </p>
                ) : (
                  filtered.map((option, index) => {
                    const isSelected = option.value === selectedValue;
                    const isActive = index === activeIndex;
                    return (
                      <div
                        key={option.value}
                        id={`${listboxId}-option-${index}`}
                        data-option-index={index}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={option.disabled || undefined}
                        onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => commit(option)}
                        className={cn(
                          "mg-transition flex min-h-7 cursor-pointer items-center gap-2 rounded-control px-2 py-1 text-mg-base",
                          isActive ? "bg-mg-shell-hover" : "bg-transparent",
                          option.disabled
                            ? "cursor-not-allowed opacity-45"
                            : "text-mg-ink",
                          isSelected && "font-medium",
                        )}
                      >
                        <span className="flex w-3.5 shrink-0 items-center justify-center text-mg-ink">
                          {isSelected ? (
                            <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate">{option.label}</span>
                          {option.description ? (
                            <span className="truncate text-mg-sm leading-4 text-mg-ink-muted">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </Portal>
        ) : null}
      </div>
    );
  },
);
