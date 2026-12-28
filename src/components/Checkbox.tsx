import { Check, Minus } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";
import { useMergedRef } from "../lib/hooks";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
  invalid?: boolean;
  error?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      className,
      label,
      description,
      indeterminate = false,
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
    const innerRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(ref, innerRef);
    const isInvalid = invalid || Boolean(error);

    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    return (
      <div className={cn("flex flex-col", className)}>
        <label
          htmlFor={inputId}
          className={cn(
            "group inline-flex items-start gap-2 text-mg-base leading-5 text-mg-ink",
            disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
          )}
        >
          <span className="relative mt-0.5 inline-flex size-3.5 shrink-0 items-center justify-center">
            <input
              ref={mergedRef}
              id={inputId}
              type="checkbox"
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
                "mg-transition pointer-events-none flex size-3.5 items-center justify-center rounded-mg-xs border",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-mg-focus peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-mg-surface",
                isChecked || indeterminate
                  ? "border-mg-primary bg-mg-primary text-mg-primary-fg"
                  : "border-mg-line-strong bg-mg-surface text-transparent hover:border-mg-ink-muted",
                isInvalid && "border-mg-err",
                "group-hover:border-mg-ink-muted",
              )}
            >
              {indeterminate ? (
                <Minus size={10} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Check
                  size={11}
                  strokeWidth={2.4}
                  aria-hidden="true"
                  className={cn(
                    "transition-opacity duration-100",
                    isChecked ? "opacity-100" : "opacity-0",
                  )}
                />
              )}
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
        <FieldMessage id={messageId} error={error} className="ml-5.5" />
      </div>
    );
  },
);
