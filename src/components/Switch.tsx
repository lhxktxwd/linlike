import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";

export interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "role"> {
  label?: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  error?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    className,
    label,
    description,
    invalid = false,
    error,
    onCheckedChange,
    onChange,
    checked,
    defaultChecked,
    disabled,
    id,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = label ? `${inputId}-label` : undefined;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const messageId = error ? `${inputId}-message` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, messageId].filter(Boolean).join(" ") ||
    undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(
    Boolean(defaultChecked),
  );
  const isChecked = checked ?? uncontrolledChecked;
  const isInvalid = invalid || Boolean(error);

  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-start gap-2 text-mg-base leading-5 text-mg-ink",
          disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
        )}
      >
        <span className="relative mt-0.5 inline-flex">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            role="switch"
            checked={isChecked}
            disabled={disabled}
            aria-labelledby={labelId}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy}
            className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            onChange={(event) => {
              if (checked === undefined) {
                setUncontrolledChecked(event.currentTarget.checked);
              }
              onCheckedChange?.(event.currentTarget.checked);
              onChange?.(event);
            }}
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              "mg-transition flex h-4 w-7 items-center rounded-pill border p-0.5",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-mg-focus peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-mg-surface",
              isChecked
                ? "border-mg-primary bg-mg-primary hover:bg-mg-primary-hover"
                : "border-mg-line-default bg-mg-shell-active hover:bg-mg-shell-hover",
              isInvalid && "border-mg-err",
            )}
          >
            <span
              className={cn(
                "mg-switch-thumb size-3 rounded-full bg-mg-surface shadow-mg-xs",
                isChecked ? "translate-x-3" : "translate-x-0",
              )}
            />
          </span>
        </span>
        {label || description ? (
          <span className="flex min-w-0 flex-col">
            {label ? (
              <span id={labelId} className="select-none">
                {label}
              </span>
            ) : null}
            {description ? (
              <span id={descriptionId} className="text-mg-sm leading-4 text-mg-ink-muted">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </label>
      <FieldMessage id={messageId} error={error} className="ml-9" />
    </div>
  );
});
