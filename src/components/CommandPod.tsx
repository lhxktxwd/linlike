import { CornerDownLeft, Search, Terminal } from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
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
import { Kbd } from "./Kbd";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  description?: string;
  icon?: ReactNode;
  keywords?: string[];
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPodProps {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: CommandItem) => void;
  placeholder?: string;
  emptyMessage?: string;
  hotkey?: string;
  enableHotkey?: boolean;
  showLauncher?: boolean;
  launcherLabel?: string;
  position?: "center" | "bottom" | "corner";
  ariaLabel?: string;
  className?: string;
}

export function CommandPod({
  items,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  placeholder = "Search commands, records, or actions…",
  emptyMessage = "No matching commands",
  hotkey = "k",
  enableHotkey = true,
  showLauncher = true,
  launcherLabel = "Search commands…",
  position = "center",
  ariaLabel = "Command palette",
  className,
}: CommandPodProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const listId = useId();
  const { mounted, state } = usePresence(open);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      [item.label, item.group, item.description, ...(item.keywords ?? [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const groups: Array<{ label: string; items: CommandItem[] }> = [];
    for (const item of filtered) {
      const label = item.group ?? "Commands";
      const last = groups[groups.length - 1];
      if (last && last.label === label) {
        last.items.push(item);
      } else {
        groups.push({ label, items: [item] });
      }
    }
    return groups;
  }, [filtered]);

  const enabledIndexes = filtered
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    setQuery("");
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(enabledIndexes[0] ?? -1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const active = listRef.current?.querySelector<HTMLElement>(
      `[data-command-index="${activeIndex}"]`,
    );
    if (active && typeof active.scrollIntoView === "function") {
      active.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  useEffect(() => {
    if (!enableHotkey) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === hotkey.toLowerCase()
      ) {
        event.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableHotkey, hotkey, open, controlledOpen]);

  const close = () => {
    setOpen(false);
  };

  useEscapeKey(open, close);
  useLockBodyScroll(open);
  useFocusTrap(open, panelRef, inputRef as RefObject<HTMLElement | null>);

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

  const runItem = (item: CommandItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    onSelect?.(item);
    close();
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = filtered[activeIndex];
      if (item) runItem(item);
    }
  };

  const hotkeyLabel =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
      ? `⌘${hotkey.toUpperCase()}`
      : `Ctrl ${hotkey.toUpperCase()}`;

  let flatIndex = -1;

  return (
    <>
      {showLauncher ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "mg-transition fixed bottom-5 left-1/2 z-40 flex h-9 -translate-x-1/2 items-center gap-2.5 rounded-float bg-mg-surface/96 px-3 text-mg-base text-mg-ink-2 shadow-mg-pod backdrop-blur-[var(--spacing-mg-12)]",
            "hover:bg-mg-surface-subtle hover:text-mg-ink active:bg-mg-shell-hover",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-2 focus-visible:ring-offset-mg-shell",
            "disabled:pointer-events-none disabled:opacity-45",
            className,
          )}
        >
          <Terminal size={15} strokeWidth={1.6} aria-hidden="true" className="text-mg-ink-muted" />
          <span>{launcherLabel}</span>
          <Kbd>{hotkeyLabel}</Kbd>
        </button>
      ) : null}

      {mounted ? (
        <Portal>
          <div
            className="mg-overlay fixed inset-0 z-[var(--z-mg-command)]"
            data-state={state}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel}
              data-state={state}
              onMouseDown={(event) => event.stopPropagation()}
              className={cn(
              "mg-float overflow-hidden rounded-float bg-mg-surface/96 text-mg-ink shadow-mg-pod backdrop-blur-[var(--spacing-mg-12)]",
                position === "center" &&
                "absolute left-1/2 top-[14vh] w-[min(var(--spacing-mg-560),calc(100vw-var(--spacing-mg-32)))] -translate-x-1/2",
                position === "bottom" &&
                "absolute bottom-6 left-1/2 w-[min(var(--spacing-mg-560),calc(100vw-var(--spacing-mg-32)))] -translate-x-1/2",
                position === "corner" &&
                "absolute bottom-mg-18 right-mg-18 w-mg-446 max-w-[calc(100%-var(--spacing-mg-36))]",
              )}
            >
              <div className="flex h-11 items-center gap-2.5 border-b border-mg-line px-3.5">
                <Search size={16} strokeWidth={1.6} aria-hidden="true" className="shrink-0 text-mg-ink-muted" />
                <input
                  ref={inputRef}
                  id={inputId}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeIndex >= 0 ? `${listId}-item-${activeIndex}` : undefined
                  }
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  className="h-full flex-1 bg-transparent text-mg-md text-mg-ink placeholder:text-mg-ink-muted focus:outline-none"
                />
                <Kbd>ESC</Kbd>
              </div>
              <div
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label={ariaLabel}
                className="max-h-[min(var(--spacing-mg-420),58vh)] overflow-y-auto p-1.5"
              >
                {filtered.length === 0 ? (
                  <p className="px-3 py-8 text-center text-mg-base text-mg-ink-muted">
                    {emptyMessage}
                  </p>
                ) : (
                  grouped.map((group) => (
                    <div key={group.label} className="mb-1 last:mb-0">
                  <p className="px-2 pb-1 pt-1.5 text-mg-xs font-medium text-mg-ink-muted">
                        {group.label}
                      </p>
                      {group.items.map((item) => {
                        flatIndex += 1;
                        const itemIndex = flatIndex;
                        const isActive = itemIndex === activeIndex;
                        return (
                          <button
                            key={item.id}
                            id={`${listId}-item-${itemIndex}`}
                            data-command-index={itemIndex}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            aria-disabled={item.disabled || undefined}
                            tabIndex={-1}
                            onMouseEnter={() => !item.disabled && setActiveIndex(itemIndex)}
                            onClick={() => runItem(item)}
                            className={cn(
                              "mg-transition flex min-h-9 w-full items-center gap-2.5 rounded-control px-2 py-1.5 text-left text-mg-base",
                              isActive ? "bg-mg-shell-hover" : "bg-transparent",
                              item.disabled
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer",
                            )}
                          >
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-mg-sm border border-mg-line bg-mg-surface-subtle text-mg-ink-2">
                              {item.icon ?? (
                                <CornerDownLeft size={13} strokeWidth={1.6} aria-hidden="true" />
                              )}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate text-mg-ink">{item.label}</span>
                              {item.description ? (
                                <span className="truncate text-mg-sm leading-4 text-mg-ink-muted">
                                  {item.description}
                                </span>
                              ) : null}
                            </span>
                            {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
              <div className="flex h-8 items-center justify-between border-t border-mg-line px-3 text-mg-xs text-mg-ink-muted">
                <span className="flex items-center gap-1.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span>navigate</span>
                  <Kbd>↵</Kbd>
                  <span>run</span>
                </span>
                <span className="font-mono tabular-nums">{filtered.length} results</span>
              </div>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
