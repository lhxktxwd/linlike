import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  FilterBar,
  type FilterOption,
  type FilterViewOption,
} from "../src";

const filters: FilterOption[] = [
  { id: "all", label: "All", count: 12 },
  { id: "running", label: "Running", count: 8, tone: "ok" },
];

const views: FilterViewOption[] = [
  { id: "list", label: "List view" },
  { id: "grid", label: "Grid view" },
];

function FilterHarness({
  onFilterChange,
  onViewChange,
  onSearchChange,
}: {
  onFilterChange?: (id: string) => void;
  onViewChange?: (id: string) => void;
  onSearchChange?: (value: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeView, setActiveView] = useState("list");
  const [search, setSearch] = useState("");
  return (
    <FilterBar
      filters={filters}
      activeFilter={activeFilter}
      onFilterChange={(id) => {
        setActiveFilter(id);
        onFilterChange?.(id);
      }}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value);
        onSearchChange?.(value);
      }}
      views={views}
      activeView={activeView}
      onViewChange={(id) => {
        setActiveView(id);
        onViewChange?.(id);
      }}
      actions={<button type="button">Create</button>}
    />
  );
}

describe("FilterBar", () => {
  it("renders filter pills with counts and updates the active state", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();
    render(<FilterHarness onFilterChange={onFilterChange} />);

    const group = screen.getByRole("group", { name: "Filters" });
    expect(group).toBeInTheDocument();
    const all = screen.getByRole("button", { name: "All 12" });
    const running = screen.getByRole("button", { name: "Running 8" });
    expect(all).toHaveAttribute("aria-pressed", "true");
    expect(running).toHaveAttribute("aria-pressed", "false");

    await user.click(running);
    expect(onFilterChange).toHaveBeenCalledWith("running");
    expect(running).toHaveAttribute("aria-pressed", "true");
    expect(running).toHaveClass("border-mg-line", "bg-mg-surface", "font-medium");
    expect(all).toHaveAttribute("aria-pressed", "false");
  });

  it("reports search input changes", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    render(<FilterHarness onSearchChange={onSearchChange} />);

    const search = screen.getByRole("textbox", { name: "Search" });
    await user.type(search, "checkout");
    expect(search).toHaveValue("checkout");
    expect(onSearchChange).toHaveBeenLastCalledWith("checkout");
  });

  it("switches views with pressed-state semantics", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();
    render(<FilterHarness onViewChange={onViewChange} />);

    const viewGroup = screen.getByRole("group", { name: "View" });
    expect(viewGroup).toBeInTheDocument();
    const list = screen.getByRole("button", { name: "List view" });
    const grid = screen.getByRole("button", { name: "Grid view" });
    expect(list).toHaveAttribute("aria-pressed", "true");

    await user.click(grid);
    expect(onViewChange).toHaveBeenCalledWith("grid");
    expect(grid).toHaveAttribute("aria-pressed", "true");
    expect(list).toHaveAttribute("aria-pressed", "false");
  });

  it("renders actions and tone indicators", () => {
    render(<FilterHarness />);
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Running 8" }).querySelector('[aria-hidden="true"]')).toHaveClass(
      "bg-mg-ok",
    );
  });
});
