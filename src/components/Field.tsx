import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export interface FieldMessageProps {
  id?: string;
  invalid?: boolean;
  error?: ReactNode;
  hint?: ReactNode;
  className?: string;
}

export function FieldMessage({
  id,
  invalid,
  error,
  hint,
  className,
}: FieldMessageProps) {
  if (error) {
    return (
      <p id={id} role="alert" className={cn("mt-1 text-[12px] leading-4 text-mg-err", className)}>
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p
        id={id}
        className={cn(
          "mt-1 text-[12px] leading-4",
          invalid ? "text-mg-err" : "text-mg-ink-3",
          className,
        )}
      >
        {hint}
      </p>
    );
  }
  return null;
}
