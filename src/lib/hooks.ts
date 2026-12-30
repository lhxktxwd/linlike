import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
  type RefObject,
} from "react";

const FLOATING_LAYER = 90;

export type Placement =
  | "bottom-start"
  | "bottom-end"
  | "bottom"
  | "top-start"
  | "top-end"
  | "top"
  | "right"
  | "left";

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value: T | undefined;
  defaultValue: T;
  onChange?: (value: T) => void;
}): [T, (next: T | ((previous: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;
  const currentRef = useRef(current);
  currentRef.current = current;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (previous: T) => T)(currentRef.current)
          : next;
      if (!isControlled) {
        setUncontrolled(resolved);
      }
      onChangeRef.current?.(resolved);
    },
    [isControlled],
  );

  return [current, setValue];
}

export function useMergedRef<T>(
  first: Ref<T> | undefined,
  second: Ref<T> | undefined,
): (node: T | null) => void {
  return useCallback(
    (node: T | null) => {
      for (const ref of [first, second]) {
        if (!ref) continue;
        if (typeof ref === "function") {
          ref(node);
        } else {
          ref.current = node;
        }
      }
    },
    [first, second],
  );
}

export function usePresence(
  open: boolean,
  duration = 170,
): { mounted: boolean; state: "open" | "closed" } {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const timer = window.setTimeout(() => setMounted(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, mounted, duration]);

  return {
    mounted: open || mounted,
    state: open ? "open" : "closed",
  };
}

const overlayStack: symbol[] = [];

export function useEscapeKey(
  active: boolean,
  onEscape: () => void,
  enabled = true,
): void {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!active || !enabled) return;
    const id = Symbol("mg-overlay");
    overlayStack.push(id);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (overlayStack[overlayStack.length - 1] !== id) return;
      event.preventDefault();
      onEscapeRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const index = overlayStack.indexOf(id);
      if (index >= 0) overlayStack.splice(index, 1);
    };
  }, [active, enabled]);
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (element) =>
      element.getAttribute("aria-hidden") !== "true" &&
      !element.hasAttribute("disabled"),
  );
}

export function useFocusTrap(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
  initialFocusRef?: RefObject<HTMLElement | null>,
  restoreFocus = true,
): void {
  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    const previousActive = document.activeElement as HTMLElement | null;
    const initialTarget =
      initialFocusRef?.current ??
      getFocusableElements(container)[0] ??
      container;
    initialTarget.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const activeElement = document.activeElement;
      const focusIsInside =
        activeElement instanceof Node && container.contains(activeElement);

      if (event.shiftKey) {
        if (!focusIsInside || activeElement === first || activeElement === container) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (!focusIsInside || activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (restoreFocus && previousActive?.isConnected) {
        previousActive.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef, restoreFocus]);
}

let bodyLockCount = 0;
let previousBodyOverflow = "";

export function useLockBodyScroll(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    if (bodyLockCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    bodyLockCount += 1;
    return () => {
      bodyLockCount -= 1;
      if (bodyLockCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [active]);
}

export function useClickOutside(
  active: boolean,
  onOutside: (event: PointerEvent) => void,
  ...refs: Array<RefObject<HTMLElement | null>>
): void {
  const handlerRef = useRef(onOutside);
  handlerRef.current = onOutside;

  useEffect(() => {
    if (!active) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (refs.some((ref) => ref.current?.contains(target))) return;
      handlerRef.current(event);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
    // refs are stable ref objects; resubscribing on identity changes is harmless.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ...refs]);
}

function getScrollableAncestors(element: HTMLElement): HTMLElement[] {
  const ancestors: HTMLElement[] = [];
  let current = element.parentElement;
  while (current && current !== document.body) {
    const style = window.getComputedStyle(current);
    if (/(auto|scroll|overlay)/.test(style.overflowY)) {
      ancestors.push(current);
    } else if (/(auto|scroll|overlay)/.test(style.overflowX)) {
      ancestors.push(current);
    }
    current = current.parentElement;
  }
  return ancestors;
}

export function useAnchoredPosition(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
  options: {
    placement?: Placement;
    offset?: number;
    matchWidth?: boolean;
    flip?: boolean;
    onAnchorOutOfView?: () => void;
  } = {},
): CSSProperties {
  const {
    placement = "bottom-start",
    offset = 4,
    matchWidth = false,
    flip = true,
    onAnchorOutOfView,
  } = options;
  const initialStyle: CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    visibility: "hidden",
    zIndex: FLOATING_LAYER,
  };
  const styleRef = useRef<CSSProperties>(initialStyle);
  const outOfViewRef = useRef(false);
  const outOfViewCallbackRef = useRef(onAnchorOutOfView);
  outOfViewCallbackRef.current = onAnchorOutOfView;

  if (!open) {
    styleRef.current = initialStyle;
    outOfViewRef.current = false;
  }

  useIsomorphicLayoutEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    if (!anchor) return;

    const scrollableAncestors = getScrollableAncestors(anchor);

    const isAnchorVisible = (): boolean => {
      const anchorRect = anchor.getBoundingClientRect();
      if (anchorRect.width === 0 || anchorRect.height === 0) return true;
      const viewport = {
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
        left: 0,
      };
      if (
        anchorRect.bottom <= viewport.top ||
        anchorRect.top >= viewport.bottom ||
        anchorRect.right <= viewport.left ||
        anchorRect.left >= viewport.right
      ) {
        return false;
      }
      for (const ancestor of scrollableAncestors) {
        const rect = ancestor.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        if (
          anchorRect.bottom <= rect.top ||
          anchorRect.top >= rect.bottom ||
          anchorRect.right <= rect.left ||
          anchorRect.left >= rect.right
        ) {
          return false;
        }
      }
      return true;
    };

    const update = () => {
      const floating = floatingRef.current;
      if (!floating) return;
      const anchorRect = anchor.getBoundingClientRect();
      const floatingRect = floating.getBoundingClientRect();
      const margin = 8;
      let top = anchorRect.bottom + offset;
      let left = anchorRect.left;

      if (placement === "bottom-end") {
        left = anchorRect.right - floatingRect.width;
      } else if (placement === "bottom") {
        left = anchorRect.left + anchorRect.width / 2 - floatingRect.width / 2;
      } else if (placement === "top-start") {
        top = anchorRect.top - offset - floatingRect.height;
      } else if (placement === "top-end") {
        top = anchorRect.top - offset - floatingRect.height;
        left = anchorRect.right - floatingRect.width;
      } else if (placement === "top") {
        top = anchorRect.top - offset - floatingRect.height;
        left = anchorRect.left + anchorRect.width / 2 - floatingRect.width / 2;
      } else if (placement === "right") {
        top = anchorRect.top + anchorRect.height / 2 - floatingRect.height / 2;
        left = anchorRect.right + offset;
      } else if (placement === "left") {
        top = anchorRect.top + anchorRect.height / 2 - floatingRect.height / 2;
        left = anchorRect.left - offset - floatingRect.width;
      }

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const fitsBelow = top + floatingRect.height <= viewportHeight - margin;
      const fitsAbove = anchorRect.top - offset - floatingRect.height >= margin;
      const isBottomPlacement =
        placement === "bottom-start" ||
        placement === "bottom-end" ||
        placement === "bottom";
      const isTopPlacement =
        placement === "top-start" ||
        placement === "top-end" ||
        placement === "top";

      if (flip && isBottomPlacement && !fitsBelow && fitsAbove) {
        top = anchorRect.top - offset - floatingRect.height;
      } else if (flip && isTopPlacement && top < margin) {
        top = anchorRect.bottom + offset;
      }

      left = Math.min(
        Math.max(margin, left),
        Math.max(margin, viewportWidth - floatingRect.width - margin),
      );
      top = Math.min(
        Math.max(margin, top),
        Math.max(margin, viewportHeight - floatingRect.height - margin),
      );

      const nextStyle: CSSProperties = {
        position: "fixed",
        top,
        left,
        width: matchWidth ? anchorRect.width : undefined,
        visibility: "visible",
        zIndex: FLOATING_LAYER,
      };

      styleRef.current = nextStyle;
      floating.style.position = "fixed";
      floating.style.top = `${top}px`;
      floating.style.left = `${left}px`;
      floating.style.zIndex = String(FLOATING_LAYER);
      floating.style.visibility = "visible";
      if (matchWidth) {
        floating.style.width = `${anchorRect.width}px`;
      } else {
        floating.style.removeProperty("width");
      }

      const visible = isAnchorVisible();
      if (!visible) {
        if (!outOfViewRef.current) {
          outOfViewRef.current = true;
          outOfViewCallbackRef.current?.();
        }
      } else {
        outOfViewRef.current = false;
      }
    };

    update();
    for (const ancestor of scrollableAncestors) {
      ancestor.addEventListener("scroll", update, { passive: true });
    }
    document.addEventListener("scroll", update, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(update);
      observer.observe(anchor);
      for (const ancestor of scrollableAncestors) {
        observer.observe(ancestor);
      }
      if (floatingRef.current) observer.observe(floatingRef.current);
    }

    return () => {
      for (const ancestor of scrollableAncestors) {
        ancestor.removeEventListener("scroll", update);
      }
      document.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [open, anchorRef, floatingRef, placement, offset, matchWidth, flip]);

  return styleRef.current;
}
