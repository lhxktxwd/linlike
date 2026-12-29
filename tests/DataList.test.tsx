import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, DataList, type DataListColumn } from "../src";

interface Row {
  id: string;
  name: string;
  status: string;
}

const rows: Row[] = [
  { id: "WRK-1", name: "Checkout API", status: "Running" },
  { id: "WRK-2", name: "Search Indexer", status: "Running" },
  { id: "WRK-3", name: "Edge Telemetry", status: "Degraded" },
];

const columns: DataListColumn<Row>[] = [
  { id: "name", header: "Workload", render: (row) => row.name },
  { id: "id", header: "ID", render: (row) => row.id },
  { id: "status", header: "Status", render: (row) => row.status },
];

function Harness({ onAction }: { onAction?: (count: number) => void }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  return (
    <DataList
      ariaLabel="Workloads"
      rows={rows}
      columns={columns}
      getRowId={(row) => row.id}
      rowLabel={(row) => row.name}
      selectedIds={selectedIds}
      onSelectedChange={setSelectedIds}
      batchActions={(selectedRows, clear) => (
        <>
          <Button size="sm" onClick={() => onAction?.(selectedRows.length)}>
            Export
          </Button>
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear from bar
          </Button>
        </>
      )}
    />
  );
}

describe("DataList", () => {
  it("renders dense 38px rows and does not show BatchBar before selection", () => {
    render(<Harness />);
    const row = screen.getByRole("row", { name: /Checkout API/ });
    expect(row).toHaveClass("h-row");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("reserves a usable minimum width so header labels cannot overlap", () => {
    render(<Harness />);
    const [headerRow] = screen.getAllByRole("row");

    // 36px select column + 3 x 180px flexible minimums + 32px row padding.
    expect(headerRow).toHaveStyle({ minWidth: "608px" });
    expect(screen.getByRole("row", { name: /Checkout API/ })).toHaveStyle({
      minWidth: "608px",
    });

    const idHeader = screen.getByRole("columnheader", { name: "ID" });
    expect(idHeader).toHaveClass("overflow-hidden");
    expect(screen.getByText("ID")).toHaveClass("truncate");
  });

  it("supports multi-select and reveals the BatchBar with selected count", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Harness onAction={onAction} />);

    await user.click(screen.getByRole("checkbox", { name: "Select Checkout API" }));
    await user.click(screen.getByRole("checkbox", { name: "Select Edge Telemetry" }));

    const selectedRows = screen
      .getAllByRole("row")
      .filter((item) => item.getAttribute("data-state") === "selected");
    expect(selectedRows).toHaveLength(2);

    const bar = screen.getByRole("status");
    expect(within(bar).getByText("2")).toBeInTheDocument();
    expect(within(bar).getByText("selected")).toBeInTheDocument();

    await user.click(within(bar).getByRole("button", { name: "Export" }));
    expect(onAction).toHaveBeenCalledWith(2);
  });

  it("selects all rows via the header checkbox and clears via BatchBar", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");

    await user.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("unselects a row when its checkbox is toggled off", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const checkbox = screen.getByRole("checkbox", { name: "Select Search Indexer" });
    await user.click(checkbox);
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");
    await user.click(checkbox);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("calls onRowClick without toggling selection", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      <DataList
        ariaLabel="Workloads"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowLabel={(row) => row.name}
        onRowClick={onRowClick}
      />,
    );
    await user.click(screen.getByText("Checkout API"));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("toggles selection with Space while Enter opens the row", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      <DataList
        ariaLabel="Workloads"
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        rowLabel={(row) => row.name}
        onRowClick={onRowClick}
      />,
    );

    const row = screen.getByRole("row", { name: /Checkout API/ });
    row.focus();
    await user.keyboard(" ");
    expect(row).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");
    expect(onRowClick).not.toHaveBeenCalled();

    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });
});
