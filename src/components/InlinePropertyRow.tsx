import { Check, Pencil, X } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { FieldMessage } from "./Field";

export interface InlinePropertyRowProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  label: ReactNode;
  value?: ReactNode;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  editable?: boolean;
  multiline?: boolean;
  mono?: boolean;
  placeholder?: string;
  disabled?: boolean;
  validate?: (value: string) => string | undefined;
  labelWidth?: number;
}

export const InlinePropertyRow = forwardRef<HTMLDivElement, InlinePropertyRowProps>(
  function InlinePropertyRow(
    {
      className,
      label,
      value,
      defaultValue = "",
      onValueChange,
      editable = true,
      multiline = false,
      mono = false,
      placeholder = "—",
      disabled = false,
      validate,
      labelWidth = 96,
      ...props
    },
    ref,
  ) {
    const [internalValue, setInternalValue] = useState(
      defaultValue || (typeof value === "string" ? value : ""),
    );
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(internalValue);
    const [error, setError] = useState<string | undefined>();
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
    const fieldId = useId();
    const errorId = `${fieldId}-error`;

    useEffect(() => {
      if (typeof value === "string") setInternalValue(value);
    }, [value]);

    useEffect(() => {
      if (!editing) return;
      const frame = window.requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true });
        if (inputRef.current && "select" in inputRef.current) {
          inputRef.current.select();
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }, [editing]);

    const beginEditing = () => {
      if (!editable || disabled) return;
      setDraft(internalValue);
      setError(undefined);
      setEditing(true);
    };

    const cancel = () => {
      setDraft(internalValue);
      setError(undefined);
      setEditing(false);
    };

    const commit = () => {
      const validationError = validate?.(draft);
      if (validationError) {
        setError(validationError);
        return;
      }
      setInternalValue(draft);
      onValueChange?.(draft);
      setError(undefined);
      setEditing(false);
    };

    const renderedValue = value !== undefined ? value : internalValue || placeholder;
    const isEmpty = value === undefined ? !internalValue : false;

    return (
      <div
        ref={ref}
        className={cn("group flex min-h-8 items-start gap-3 py-0.5", className)}
        {...props}
      >
        <div
          className="shrink-0 pt-1.5 text-mg-sm leading-4 text-mg-ink-muted"
          style={{ width: labelWidth }}
        >
          {label}
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <div>
              {multiline ? (
                <textarea
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  aria-label={typeof label === "string" ? label : "Edit value"}
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? errorId : undefined}
                  value={draft}
                  rows={3}
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={commit}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      cancel();
                    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                      event.preventDefault();
                      commit();
                    }
                  }}
                  className={cn(
                    "mg-transition block min-h-mg-64 w-full resize-y rounded-control border bg-mg-surface px-2 py-1 text-mg-base leading-5 text-mg-ink",
                    "focus:border-mg-ink focus:outline-none focus:ring-2 focus:ring-mg-line-strong/25",
                    error
                      ? "border-mg-err bg-mg-err-bg focus:border-mg-err focus:ring-mg-err/20"
                      : "border-mg-line-default",
                    mono && "font-mono tabular-nums",
                  )}
                />
              ) : (
                <input
                  ref={inputRef as React.RefObject<HTMLInputElement>}
                  type="text"
                  aria-label={typeof label === "string" ? label : "Edit value"}
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={error ? errorId : undefined}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onBlur={commit}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      cancel();
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      commit();
                    }
                  }}
                  className={cn(
                    "mg-transition h-control w-full rounded-control border bg-mg-surface px-2 text-mg-base text-mg-ink",
                    "focus:border-mg-ink focus:outline-none focus:ring-2 focus:ring-mg-line-strong/25",
                    error
                      ? "border-mg-err bg-mg-err-bg focus:border-mg-err focus:ring-mg-err/20"
                      : "border-mg-line-default",
                    mono && "font-mono tabular-nums",
                  )}
                />
              )}
              <FieldMessage id={errorId} error={error} />
            </div>
          ) : editable ? (
            <button
              type="button"
              disabled={disabled}
              aria-label={`Edit ${typeof label === "string" ? label : "property"}`}
              onClick={beginEditing}
              className={cn(
                "mg-transition flex min-h-7 w-full items-center justify-between gap-2 rounded-control px-2 py-1 text-left text-mg-base",
                "hover:bg-mg-shell focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus",
                "disabled:pointer-events-none disabled:opacity-45",
                mono && "font-mono tabular-nums",
                isEmpty ? "text-mg-ink-muted" : "text-mg-ink",
              )}
            >
              <span className="min-w-0 truncate">{renderedValue}</span>
              <span className="flex shrink-0 items-center gap-1 text-mg-ink-muted opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-within:opacity-100">
                <Pencil size={13} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </button>
          ) : (
            <div
              className={cn(
                "flex min-h-7 items-center px-2 py-1 text-mg-base text-mg-ink",
                mono && "font-mono tabular-nums",
              )}
            >
              {renderedValue}
            </div>
          )}
          {editing ? (
            <div className="mt-1 flex items-center gap-1">
              <button
                type="button"
                aria-label="Save"
                onMouseDown={(event) => event.preventDefault()}
                onClick={commit}
                className="mg-transition flex size-6 items-center justify-center rounded-control text-mg-ok hover:bg-mg-shell-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
              >
                <Check size={13} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Cancel"
                onMouseDown={(event) => event.preventDefault()}
                onClick={cancel}
                className="mg-transition flex size-6 items-center justify-center rounded-control text-mg-ink-muted hover:bg-mg-shell-hover hover:text-mg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
              >
                <X size={13} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);
