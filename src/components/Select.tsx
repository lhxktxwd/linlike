import { ChevronDown } from "lucide-react";
import {
  forwardRef,
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  selectSize?: "sm" | "md";
  placeholder?: string;
  wrapperClassName?: string;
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
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const messageId = `${selectId}-message`;
    const isInvalid = invalid || Boolean(error);
    const describedBy = [ariaDescribedBy, error || hint ? messageId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

    const hasPlaceholder = Boolean(placeholder);
    const showsPlaceholder =
      hasPlaceholder &&
      (value === "" || (value === undefined && (defaultValue === undefined || defaultValue === "")));

    return (
      <div className={cn("w-full", wrapperClassName)}>
        <div className="relative flex w-full items-center">
          <select
            data-placeholder={showsPlaceholder || undefined}
            ref={ref}
            id={selectId}
            disabled={disabled}
            value={value}
            defaultValue={hasPlaceholder && defaultValue === undefined ? "" : defaultValue}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              "mg-select mg-transition h-control w-full appearance-none rounded-control border border-mg-line-default bg-mg-surface pl-2.5 pr-8 text-left text-mg-base text-mg-ink",
              "hover:border-mg-line-strong",
              "focus:border-mg-ink focus:outline-none focus:ring-2 focus:ring-mg-line-strong/25",
              "disabled:cursor-not-allowed disabled:border-mg-line disabled:bg-mg-surface-subtle disabled:text-mg-ink-muted",
              selectSize === "sm" && "h-control-sm",
              isInvalid &&
                "border-mg-err bg-mg-err-bg hover:border-mg-err focus:border-mg-err focus:ring-mg-err/20",
              className,
            )}
            {...props}
          >
            {hasPlaceholder ? (
              <option value="" disabled>
                {placeholder}
              </option>
            ) : null}
            {children}
          </select>
          <ChevronDown
            aria-hidden="true"
            size={14}
            strokeWidth={1.6}
            className="pointer-events-none absolute right-2.5 text-mg-ink-muted"
          />
        </div>
        <FieldMessage
          id={messageId}
          invalid={isInvalid}
          error={error}
          hint={hint}
        />
      </div>
    );
  },
);
