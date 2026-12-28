import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../lib/cn";

export const buttonVariants = cva(
  [
    "mg-transition inline-flex shrink-0 select-none items-center justify-center gap-1.5",
    "whitespace-nowrap rounded-control border font-medium leading-none",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus focus-visible:ring-offset-2 focus-visible:ring-offset-mg-surface",
    "disabled:pointer-events-none disabled:opacity-45",
  ],
  {
    variants: {
      variant: {
        primary:
          "border-mg-primary bg-mg-primary text-mg-primary-fg shadow-mg-xs hover:border-mg-primary-hover hover:bg-mg-primary-hover active:border-mg-primary active:bg-mg-primary",
        secondary:
          "border-mg-line-default bg-mg-surface text-mg-ink shadow-mg-xs hover:border-mg-line-strong hover:bg-mg-surface-subtle active:border-mg-line-strong active:bg-mg-shell-hover",
        ghost:
          "border-transparent bg-transparent text-mg-ink-2 hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active",
        danger:
          "border-mg-err/30 bg-mg-surface text-mg-err hover:border-mg-err/50 hover:bg-mg-err-bg active:border-mg-err active:bg-mg-err-bg",
      },
      size: {
        sm: "h-control-sm px-2.5 text-mg-sm",
        md: "h-control px-3 text-mg-base",
        icon: "size-control p-0",
        "icon-sm": "size-control-sm p-0",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant, size, loading = false, disabled, children, type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : null}
        {children}
      </button>
    );
  },
);
