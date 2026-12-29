export function rect({
  top,
  left = 0,
  width = 0,
  height = 0,
}: {
  top: number;
  left?: number;
  width?: number;
  height?: number;
}): DOMRect {
  const value = {
    x: left,
    y: top,
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
  };
  return {
    ...value,
    toJSON: () => value,
  } as DOMRect;
}

export function mockRect(
  element: Element,
  getRect: () => DOMRect,
): void {
  element.getBoundingClientRect = getRect;
}
