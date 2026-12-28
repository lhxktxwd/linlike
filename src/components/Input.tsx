import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";

const fieldBase = [
  "mg-transition w-full rounded-control border bg-mg-surface text-[13px] text-mg-ink",
  "placeholder:text-mg-ink-3",
  "hover:border-mg-line-strong",
  "focus:border-mg-focus focus:outline-none focus:ring-2 focus:ring-mg-focus/20",
  "disabled:cursor-not-allowed disabled:border-mg-line disabled:bg-mg-surface-subtle disabled:text-mg-ink-3",
  "read-only:border-mg-line read-only:bg-mg-surface-subtle read-only:text-mg-ink-3",
];

const invalidField = [
  "border-mg-err bg-mg-err-bg text-mg-ink",
  "hover:border-mg-err",
  "focus:border-mg-err focus:ring-mg-err/20",
];

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  inputSize?: "sm" | "md";
  leading?: ReactNode;
  trailing?: ReactNode;
  mono?: boolean;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    wrapperClassName,
    invalid = false,
    error,
    hint,
    inputSize = "md",
    leading,
    trailing,
    mono = false,
    id,
    "aria-describedby": ariaDescribedBy,
    disabled,
    readOnly,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const isInvalid = invalid || Boolean(error);
  const describedBy = [ariaDescribedBy, error || hint ? messageId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      <div className="relative flex w-full items-center">
        {leading ? (
          <span className="pointer-events-none absolute left-2.5 flex items-center text-mg-ink-3">
            {leading}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldBase,
            "h-control px-2.5 leading-none",
            inputSize === "sm" && "h-control-sm",
            leading && "pl-7",
            trailing && "pr-7",
            mono && "font-mono tabular-nums",
            isInvalid && invalidField,
            className,
          )}
          {...props}
        />
        {trailing ? (
          <span className="absolute right-2.5 flex items-center text-mg-ink-3">
            {trailing}
          </span>
        ) : null}
      </div>
      <FieldMessage
        id={messageId}
        invalid={isInvalid}
        error={error}
        hint={hint}
      />
    </div>
  );
});
