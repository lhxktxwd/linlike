import { ChevronDown } from "lucide-react";
import {
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "../lib/cn";
import {
  useClickOutside,
  useEscapeKey,
  useMergedRef,
} from "../lib/hooks";
import { FieldMessage } from "./Field";
import {
  ListboxOption,
  ListboxPanel,
  ListboxSurface,
  useListboxPopover,
} from "./Listbox";

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  selectSize?: "sm" | "md";
  placeholder?: string;
  wrapperClassName?: string;
}

interface SelectOptionItem {
  value: string;
  label: ReactNode;
  disabled: boolean;
  placeholder?: boolean;
}

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeText).join("");
  }
  if (isValidElement(node)) {
    return nodeText((node.props as { children?: ReactNode }).children);
  }
  return "";
}

function collectSelectOptions(children: ReactNode): SelectOptionItem[] {
  const options: SelectOptionItem[] = [];

  const visit = (node: ReactNode, groupDisabled = false) => {
    if (Array.isArray(node)) {
      node.forEach((child) => visit(child, groupDisabled));
      return;
    }
    if (!isValidElement(node)) return;

    const element = node as ReactElement<{
      children?: ReactNode;
      disabled?: boolean;
      label?: string;
      value?: string | number | readonly string[];
    }>;

    if (element.type === "option") {
      const text = nodeText(element.props.children).trim();
      const rawValue = element.props.value;
      const value =
        rawValue === undefined
          ? text
          : Array.isArray(rawValue)
            ? String(rawValue[0] ?? "")
            : String(rawValue);
      options.push({
        value,
        label: element.props.label ?? element.props.children ?? text,
        disabled: groupDisabled || Boolean(element.props.disabled),
      });
      return;
    }

    if (element.type === "optgroup" || element.type === Fragment) {
      visit(
        element.props.children,
        groupDisabled ||
          (element.type === "optgroup" && Boolean(element.props.disabled)),
      );
    }
  };

  visit(children);
  return options;
}

function singleValue(
  candidate: string | number | readonly string[] | undefined,
): string | undefined {
  if (candidate === undefined) return undefined;
  if (typeof candidate === "string" || typeof candidate === "number") {
    return String(candidate);
  }
  return candidate[0] === undefined ? "" : String(candidate[0]);
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      className,
      wrapperClassName,
      invalid = false,
      error,
      hint,
      selectSize = "md",
      placeholder,
      id,
      "aria-describedby": ariaDescribedBy,
      disabled,
      children,
      value,
      defaultValue,
      onChange,
      onInput,
      onFocus,
      onBlur,
      onClick,
      onKeyDown,
      name,
      form,
      required,
      multiple,
      autoComplete,
      ...triggerProps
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

    const parsedOptions = useMemo(
      () => collectSelectOptions(children),
      [children],
    );
    const hasPlaceholder = Boolean(placeholder);
    const items = useMemo<SelectOptionItem[]>(
      () =>
        hasPlaceholder
          ? [
              {
                value: "",
                label: placeholder,
                disabled: true,
                placeholder: true,
              },
              ...parsedOptions,
            ]
          : parsedOptions,
      [hasPlaceholder, parsedOptions, placeholder],
    );

    const controlledValue =
      value === undefined ? undefined : singleValue(value) ?? "";
    const [uncontrolled, setUncontrolled] = useState(
      singleValue(defaultValue) ??
        (hasPlaceholder ? "" : parsedOptions[0]?.value ?? ""),
    );
    const selectedValue = controlledValue ?? uncontrolled;
    const selectedItem = parsedOptions.find(
      (option) => option.value === selectedValue,
    );
    const showsPlaceholder =
      hasPlaceholder && (selectedValue === "" || !selectedItem);
    const triggerLabel = showsPlaceholder
      ? placeholder
      : selectedItem?.label ?? "";

    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const nativeRef = useRef<HTMLSelectElement>(null);
    const mergedNativeRef = useMergedRef(ref, nativeRef);
    const close = (restoreFocus = true) => {
      setOpen(false);
      setActiveIndex(-1);
      if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    };
    const { mounted, state, style } = useListboxPopover(
      open,
      triggerRef,
      floatingRef,
      { onAnchorOutOfView: () => close(false) },
    );

    const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined;
    const activeOptionId =
      activeItem && !activeItem.disabled
        ? `${listboxId}-option-${activeIndex}`
        : undefined;

    useEffect(() => {
      const native = nativeRef.current;
      if (native && native.value !== selectedValue) {
        native.value = selectedValue;
      }
    }, [open, selectedValue]);

    useEffect(() => {
      if (!open || activeIndex < 0) return;
      const active = listRef.current?.querySelector<HTMLElement>(
        `[data-option-index="${activeIndex}"]`,
      );
      if (active && typeof active.scrollIntoView === "function") {
        active.scrollIntoView({ block: "nearest" });
      }
    }, [activeIndex, open]);

    const enabledIndex = (from: "first" | "last") => {
      if (items.length === 0) return -1;
      if (from === "first") {
        return items.findIndex((item) => !item.disabled);
      }
      for (let index = items.length - 1; index >= 0; index -= 1) {
        if (!items[index]?.disabled) return index;
      }
      return -1;
    };

    const initialActiveIndex = () => {
      const selectedIndex = items.findIndex(
        (item) => item.value === selectedValue && !item.disabled,
      );
      return selectedIndex >= 0 ? selectedIndex : enabledIndex("first");
    };

    const openListbox = (edge?: "first" | "last") => {
      setActiveIndex(edge ? enabledIndex(edge) : initialActiveIndex());
      setOpen(true);
    };

    useEscapeKey(open, () => close(true));
    useClickOutside(open, () => close(false), triggerRef, floatingRef);

    const commit = (option: SelectOptionItem) => {
      if (option.disabled || option.placeholder) return;
      if (option.value !== selectedValue) {
        if (value === undefined) setUncontrolled(option.value);
        const native = nativeRef.current;
        if (native) {
          native.value = option.value;
          native.dispatchEvent(new Event("input", { bubbles: true }));
          native.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
      close(true);
    };

    const moveActive = (delta: number) => {
      if (items.length === 0) return;
      let next = activeIndex;
      for (let step = 0; step < items.length; step += 1) {
        next = (next + delta + items.length) % items.length;
        const candidate = items[next];
        if (candidate && !candidate.disabled) {
          setActiveIndex(next);
          return;
        }
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(event as unknown as KeyboardEvent<HTMLSelectElement>);
      if (event.defaultPrevented || disabled) return;

      if (!open) {
        if (
          event.key === "Enter" ||
          event.key === " " ||
          event.key === "ArrowDown" ||
          event.key === "ArrowUp"
        ) {
          event.preventDefault();
          openListbox();
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          openListbox(event.key === "Home" ? "first" : "last");
        }
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveActive(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveActive(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        setActiveIndex(enabledIndex("first"));
      } else if (event.key === "End") {
        event.preventDefault();
        setActiveIndex(enabledIndex("last"));
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (activeItem) commit(activeItem);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      } else if (event.key === "Tab") {
        close(false);
      }
    };

    const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
      onBlur?.(event as unknown as FocusEvent<HTMLSelectElement>);
      if (!open) return;
      const next = event.relatedTarget;
      if (!(next instanceof Node) || !floatingRef.current?.contains(next)) {
        close(false);
      }
    };

    const ariaLabel = triggerProps["aria-label"];
    const ariaLabelledBy = triggerProps["aria-labelledby"];
    const ariaRequired =
      triggerProps["aria-required"] || (required ? true : undefined);
    const buttonProps =
      triggerProps as unknown as ButtonHTMLAttributes<HTMLButtonElement>;

    return (
      <div className={cn("w-full", wrapperClassName)}>
        <button
          {...buttonProps}
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open ? activeOptionId : undefined}
          aria-required={ariaRequired}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          data-placeholder={showsPlaceholder || undefined}
          disabled={disabled}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event as unknown as MouseEvent<HTMLSelectElement>);
            if (event.defaultPrevented || disabled) return;
            if (open) {
              close(true);
            } else {
              openListbox();
            }
          }}
          onKeyDown={handleKeyDown}
          onFocus={(event: FocusEvent<HTMLButtonElement>) => {
            onFocus?.(event as unknown as FocusEvent<HTMLSelectElement>);
          }}
          onBlur={handleBlur}
          className={cn(
            "mg-transition flex w-full items-center justify-between gap-2 rounded-control border border-mg-line-default bg-mg-surface px-2.5 text-left text-mg-base",
            "h-control",
            selectSize === "sm" && "h-control-sm",
            "hover:border-mg-line-strong",
            "focus:border-mg-ink focus:outline-none focus:ring-2 focus:ring-mg-line-strong/25",
            "disabled:cursor-not-allowed disabled:border-mg-line disabled:bg-mg-surface-subtle disabled:text-mg-ink-muted",
            isInvalid &&
              "border-mg-err bg-mg-err-bg hover:border-mg-err focus:border-mg-err focus:ring-mg-err/20",
            className,
          )}
        >
          <span
            className={cn(
              "min-w-0 truncate",
              selectedItem && !showsPlaceholder
                ? "text-mg-ink"
                : "text-mg-ink-muted",
            )}
          >
            {triggerLabel}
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
        <select
          ref={mergedNativeRef}
          hidden
          tabIndex={-1}
          aria-hidden="true"
          name={name}
          form={form}
          multiple={multiple}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          defaultValue={selectedValue}
          onChange={onChange}
          onInput={onInput}
          className="hidden"
        >
          {hasPlaceholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {children}
        </select>
        <FieldMessage
          id={messageId}
          invalid={isInvalid}
          error={error}
          hint={hint}
        />

        {mounted ? (
          <ListboxSurface
            floatingRef={floatingRef}
            state={state}
            style={style}
          >
            <ListboxPanel
              listRef={listRef}
              id={listboxId}
              label={ariaLabel ?? "Options"}
              labelledBy={ariaLabelledBy}
            >
              {items.map((option, index) => {
                const isSelected =
                  !option.placeholder && option.value === selectedValue;
                return (
                  <ListboxOption
                    key={`${option.value}-${index}`}
                    id={`${listboxId}-option-${index}`}
                    index={index}
                    label={option.label}
                    selected={isSelected}
                    active={index === activeIndex}
                    disabled={option.disabled}
                    onActivate={() => setActiveIndex(index)}
                    onSelect={() => commit(option)}
                  />
                );
              })}
            </ListboxPanel>
          </ListboxSurface>
        ) : null}
      </div>
    );
  },
);
