import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Combobox, type ComboboxOption } from "../src";
import { mockRect, rect } from "./floatingTestUtils";

const options: ComboboxOption[] = [
  { value: "node", label: "Node 24", description: "Bun runtime" },
  { value: "rust", label: "Rust · Axum", description: "Native binary" },
  { value: "go", label: "Go 1.26", description: "Static binary" },
];

function Harness({ onValueChange }: { onValueChange?: (value: string) => void }) {
  const [value, setValue] = useState("node");
  return (
    <Combobox
      aria-label="Runtime"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      options={options}
    />
  );
}

describe("Combobox", () => {
  it("opens, filters options, and selects with keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Harness onValueChange={onValueChange} />);

    const trigger = screen.getByRole("combobox", { name: "Runtime" });
    await user.click(trigger);

    const search = await screen.findByRole("combobox", { name: "Search options" });
    await waitFor(() => expect(search).toHaveFocus());
    await user.type(search, "rust");
    expect(screen.getByRole("option", { name: /Rust · Axum/ })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("option", { name: /Node 24/ })).not.toBeInTheDocument();
    });

    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("rust");
    expect(trigger).toHaveTextContent("Rust · Axum");
  });

  it("closes on ESC", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("combobox", { name: "Runtime" }));
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("stays aligned when a nested scroll container moves", async () => {
    const user = userEvent.setup();
    let scrollTop = 0;
    render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 120 }}>
        <Harness />
      </div>,
    );

    const trigger = screen.getByRole("combobox", { name: "Runtime" });
    const scroller = screen.getByTestId("scroller");
    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    const surface = listbox.closest<HTMLElement>(".mg-float");
    expect(surface).not.toBeNull();

    mockRect(trigger, () =>
      rect({ top: 200 - scrollTop, left: 10, width: 200, height: 30 }),
    );
    mockRect(surface!, () => rect({ top: 0, width: 200, height: 160 }));

    scrollTop = 40;
    scroller.scrollTop = scrollTop;
    scroller.dispatchEvent(new Event("scroll"));

    expect(surface!.style.top).toBe("194px");
    expect(surface!.style.width).toBe("200px");
  });
});
