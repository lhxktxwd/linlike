import { X } from "lucide-react";
import {
  forwardRef,
  useMemo,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { useControllableState } from "../lib/hooks";
import { Checkbox } from "./Checkbox";

export interface DataListColumn<T> {
  id: string;
  header?: ReactNode;
  width?: number | string;
  align?: "left" | "center" | "right";
  className?: string;
  stopRowClick?: boolean;
  render: (row: T) => ReactNode;
}

export interface DataListProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  rows: T[];
  columns: DataListColumn<T>[];
  getRowId: (row: T) => string;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectedChange?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
  activeRowId?: string;
  selectable?: boolean;
  batchActions?:
    | ReactNode
    | ((selectedRows: T[], clearSelection: () => void) => ReactNode);
  emptyState?: ReactNode;
  ariaLabel?: string;
  rowLabel?: (row: T) => string;
}

export interface BatchBarProps extends HTMLAttributes<HTMLDivElement> {
  count: number;
  actions?: ReactNode;
  onClear?: () => void;
  label?: string;
}

export const BatchBar = forwardRef<HTMLDivElement, BatchBarProps>(
  function BatchBar(
    { className, count, actions, onClear, label = "selected", ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="status"
        aria-live="polite"
        className={cn(
          "flex h-9 items-center gap-3 rounded-canvas bg-mg-surface px-3 shadow-mg-pod",
          className,
        )}
        {...props}
      >
        <span className="flex items-center gap-1.5 text-mg-sm text-mg-ink-2">
          <span className="font-mono font-medium tabular-nums text-mg-ink">{count}</span>
          {" "}
          <span>{label}</span>
        </span>
        {actions ? <span className="h-4 w-px bg-mg-line" aria-hidden="true" /> : null}
        <div className="flex items-center gap-1.5">{actions}</div>
        {onClear ? (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={onClear}
            className="mg-transition flex size-6 items-center justify-center rounded-control text-mg-ink-muted hover:bg-mg-shell-hover hover:text-mg-ink active:bg-mg-shell-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mg-focus"
          >
            <X size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  },
);

function toGridTemplate<T>(columns: DataListColumn<T>[], selectable: boolean): string {
  const tracks = columns.map((column) => {
    if (typeof column.width === "number") return `${column.width}px`;
    if (typeof column.width === "string") return column.width;
    return "minmax(0, 1fr)";
  });
  return `${selectable ? "var(--spacing-mg-36) " : ""}${tracks.join(" ")}`;
}

const MIN_FLEX_COLUMN_WIDTH = 180;
const ROW_HORIZONTAL_PADDING = 32;

function toMinGridWidth<T>(columns: DataListColumn<T>[], selectable: boolean): number {
  let fixed = selectable ? 36 : 0;
  let flexible = 0;
  for (const column of columns) {
    if (typeof column.width === "number") {
      fixed += column.width;
    } else if (typeof column.width === "string") {
      const pixels = /^(\d+(?:\.\d+)?)px$/.exec(column.width.trim());
      if (pixels?.[1]) fixed += Number(pixels[1]);
      else flexible += 1;
    } else {
      flexible += 1;
    }
  }
  return Math.round(fixed + flexible * MIN_FLEX_COLUMN_WIDTH + ROW_HORIZONTAL_PADDING);
}

export function DataList<T>({
  rows,
  columns,
  getRowId,
  selectedIds,
  defaultSelectedIds = [],
  onSelectedChange,
  onRowClick,
  activeRowId,
  selectable = true,
  batchActions,
  emptyState,
  ariaLabel = "Items",
  rowLabel,
  className,
  ...props
}: DataListProps<T>) {
  const [selection, setSelection] = useControllableState<string[]>({
    value: selectedIds,
    defaultValue: defaultSelectedIds,
    onChange: onSelectedChange,
  });

  const rowIds = useMemo(() => rows.map(getRowId), [rows, getRowId]);
  const selectedSet = useMemo(() => new Set(selection), [selection]);
  const allSelected = rowIds.length > 0 && rowIds.every((id) => selectedSet.has(id));
  const someSelected = rowIds.some((id) => selectedSet.has(id)) && !allSelected;
  const selectedRows = useMemo(
    () => rows.filter((row) => selectedSet.has(getRowId(row))),
    [rows, selectedSet, getRowId],
  );
  const gridTemplateColumns = useMemo(
    () => toGridTemplate(columns, selectable),
    [columns, selectable],
  );
  const gridMinWidth = useMemo(
    () => toMinGridWidth(columns, selectable),
    [columns, selectable],
  );

  const clearSelection = () => {
    setSelection([]);
  };

  const toggleAll = (checked: boolean) => {
    if (checked) {
      const next = Array.from(new Set([...selection, ...rowIds]));
      setSelection(next);
    } else {
      const visible = new Set(rowIds);
      setSelection(selection.filter((id) => !visible.has(id)));
    }
  };

  const toggleRow = (id: string, checked: boolean) => {
    setSelection(
      checked
        ? Array.from(new Set([...selection, id]))
        : selection.filter((item) => item !== id),
    );
  };

  const handleRowKeyDown = (event: KeyboardEvent<HTMLDivElement>, row: T) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" && onRowClick) {
      event.preventDefault();
      onRowClick(row);
      return;
    }
    if (event.key === " " && selectable) {
      event.preventDefault();
      const id = getRowId(row);
      toggleRow(id, !selectedSet.has(id));
    }
  };

  const resolvedBatchActions =
    typeof batchActions === "function"
      ? batchActions(selectedRows, clearSelection)
      : batchActions;

  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col", className)} {...props}>
      <div role="table" aria-label={ariaLabel} aria-rowcount={rows.length + 1} className="min-h-0 flex-1 overflow-auto">
        <div
          role="row"
          className="sticky top-0 z-10 grid h-8 shrink-0 items-center border-b border-mg-line bg-mg-surface"
          style={{ gridTemplateColumns, paddingLeft: 16, paddingRight: 16, minWidth: gridMinWidth }}
        >
          {selectable ? (
            <div role="columnheader" className="flex h-full items-center justify-center">
              <Checkbox
                aria-label="Select all rows"
                checked={allSelected}
                indeterminate={someSelected}
                disabled={rows.length === 0}
                onCheckedChange={toggleAll}
              />
            </div>
          ) : null}
          {columns.map((column) => (
            <div
              key={column.id}
              role="columnheader"
              className={cn(
                "flex h-full min-w-0 items-center overflow-hidden px-2 text-mg-xs font-medium text-mg-ink-muted",
                column.align === "right" && "justify-end text-right",
                column.align === "center" && "justify-center text-center",
                column.className,
              )}
            >
              <span className="min-w-0 truncate">{column.header}</span>
            </div>
          ))}
        </div>

        {rows.length === 0 ? (
          <div role="row" className="flex items-center justify-center px-4 py-10 text-mg-sm text-mg-ink-muted">
            {emptyState ?? "No items"}
          </div>
        ) : (
          rows.map((row) => {
            const id = getRowId(row);
            const selected = selectedSet.has(id);
            const active = activeRowId === id;
            const label = rowLabel?.(row) ?? id;
            return (
              <div
                key={id}
                role="row"
                aria-selected={selectable ? selected : undefined}
                data-state={selected ? "selected" : "idle"}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={() => onRowClick?.(row)}
                onKeyDown={(event) => handleRowKeyDown(event, row)}
                className={cn(
                  "mg-transition grid h-row shrink-0 items-center border-b border-mg-line text-mg-sm-plus text-mg-ink last:border-b-0",
                  onRowClick && "cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mg-focus",
                  selected
                    ? "bg-mg-primary/[0.035] hover:bg-mg-primary/[0.055]"
                    : active
                      ? "bg-mg-shell hover:bg-mg-shell-hover"
                      : "bg-mg-surface hover:bg-mg-surface-subtle",
                )}
                style={{ gridTemplateColumns, paddingLeft: 16, paddingRight: 16, minWidth: gridMinWidth }}
              >
                {selectable ? (
                  <div
                    role="cell"
                    className="flex h-full items-center justify-center"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Checkbox
                      aria-label={`Select ${label}`}
                      checked={selected}
                      onCheckedChange={(checked) => toggleRow(id, checked)}
                    />
                  </div>
                ) : null}
                {columns.map((column) => (
                  <div
                    key={column.id}
                    role="cell"
                    className={cn(
                      "flex min-w-0 items-center overflow-hidden px-2",
                      column.align === "right" && "justify-end text-right",
                      column.align === "center" && "justify-center text-center",
                      column.className,
                    )}
                    onClick={
                      column.stopRowClick
                        ? (event) => event.stopPropagation()
                        : undefined
                    }
                  >
                    {column.render(row)}
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>

      {selection.length > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <BatchBar
            count={selection.length}
            actions={resolvedBatchActions}
            onClear={clearSelection}
            className="pointer-events-auto mg-float"
            data-state="open"
          />
        </div>
      ) : null}
    </div>
  );
}
