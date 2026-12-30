import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { Portal } from "../lib/Portal";

export type ToastTone = "neutral" | "ok" | "warn" | "info" | "err";

const toneDot: Record<ToastTone, string> = {
  neutral: "bg-mg-ink-3",
  ok: "bg-mg-ok",
  warn: "bg-mg-warn",
  info: "bg-mg-info",
  err: "bg-mg-err",
};

const toneIcon: Record<ToastTone, ReactNode> = {
  neutral: <Info size={14} strokeWidth={1.6} aria-hidden="true" />,
  ok: <CheckCircle2 size={14} strokeWidth={1.6} aria-hidden="true" className="text-mg-ok" />,
  warn: <TriangleAlert size={14} strokeWidth={1.6} aria-hidden="true" className="text-mg-warn" />,
  info: <Info size={14} strokeWidth={1.6} aria-hidden="true" className="text-mg-info" />,
  err: <CircleAlert size={14} strokeWidth={1.6} aria-hidden="true" className="text-mg-err" />,
};

export interface ToastProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  duration?: number;
  onClose?: () => void;
  action?: ReactNode;
  showIcon?: boolean;
  showClose?: boolean;
}

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    title,
    description,
    tone = "neutral",
    duration = 4000,
    onClose,
    action,
    showIcon = true,
    showClose = true,
    className,
    ...props
  },
  ref,
) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (duration <= 0 || paused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onCloseRef.current?.();
    }, remainingRef.current);
    return () => {
      window.clearTimeout(timer);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (Date.now() - startedAtRef.current),
      );
    };
  }, [duration, paused]);

  return (
    <div
      ref={ref}
      role={tone === "err" ? "alert" : "status"}
      aria-live={tone === "err" ? "assertive" : "polite"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "mg-float pointer-events-auto flex w-[min(var(--spacing-mg-360),calc(100vw-var(--spacing-mg-32)))] items-start gap-2.5 rounded-canvas bg-mg-surface px-3 py-2.5 text-mg-ink shadow-mg-pod",
        className,
      )}
      {...props}
    >
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
        {showIcon ? (
          toneIcon[tone]
        ) : (
          <span className={cn("inline-block size-1.5 rounded-pill", toneDot[tone])} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-mg-base font-medium leading-5 text-mg-ink">{title}</p>
        {description ? (
          <p className="mt-0.5 text-mg-sm leading-4 text-mg-ink-2">{description}</p>
        ) : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
      {showClose && onClose ? (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onClose}
          className="mg-transition -mr-1 -mt-1 flex size-6 shrink-0 items-center justify-center rounded-control text-mg-ink-muted hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
        >
          <X size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
});

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  duration?: number;
  action?: ReactNode;
}

interface ToastRecord extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within <ToastProvider>");
  }
  return context;
}

export interface ToastProviderProps {
  children: ReactNode;
  position?: "bottom-right" | "top-right" | "bottom-center";
  max?: number;
}

export function ToastProvider({
  children,
  position = "bottom-right",
  max = 4,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const counterRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const dismissAll = useCallback(() => setToasts([]), []);

  const toast = useCallback(
    (options: ToastOptions) => {
      counterRef.current += 1;
      const id = `mg-toast-${counterRef.current}`;
      setToasts((previous) => [...previous, { ...options, id }].slice(-max));
      return id;
    },
    [max],
  );

  const value = useMemo(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll],
  );

  const positionClass =
    position === "top-right"
      ? "right-4 top-4 items-end"
      : position === "bottom-center"
        ? "bottom-4 left-1/2 -translate-x-1/2 items-center"
        : "bottom-4 right-4 items-end";

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Portal>
        <div
          role="region"
          aria-label="Notifications"
          className={cn(
            "pointer-events-none fixed z-[var(--z-mg-toast)] flex max-h-screen flex-col gap-2",
            positionClass,
          )}
        >
          {toasts.map((item) => (
            <Toast
              key={item.id}
              title={item.title}
              description={item.description}
              tone={item.tone}
              duration={item.duration}
              action={item.action}
              onClose={() => dismiss(item.id)}
            />
          ))}
        </div>
      </Portal>
    </ToastContext.Provider>
  );
}
