import { forwardRef, useId, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  mono?: boolean;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      className,
      wrapperClassName,
      invalid = false,
      error,
      hint,
      mono = false,
      id,
      "aria-describedby": ariaDescribedBy,
      disabled,
      readOnly,
      rows = 3,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const messageId = `${textareaId}-message`;
    const isInvalid = invalid || Boolean(error);
    const describedBy = [ariaDescribedBy, error || hint ? messageId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div className={cn("w-full", wrapperClassName)}>
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "mg-transition block min-h-mg-72 w-full resize-y rounded-control border border-mg-line-default bg-mg-surface px-2.5 py-1.5 text-mg-base leading-5 text-mg-ink",
            "placeholder:text-mg-ink-muted",
            "hover:border-mg-line-strong",
            "focus:border-mg-ink focus:outline-none focus:ring-2 focus:ring-mg-line-strong/25",
            "disabled:cursor-not-allowed disabled:border-mg-line disabled:bg-mg-surface-subtle disabled:text-mg-ink-muted",
            "read-only:border-mg-line read-only:bg-mg-surface-subtle read-only:text-mg-ink-muted",
            mono && "font-mono tabular-nums",
            isInvalid &&
              "border-mg-err bg-mg-err-bg hover:border-mg-err focus:border-mg-err focus:ring-mg-err/20",
            className,
          )}
          {...props}
        />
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
