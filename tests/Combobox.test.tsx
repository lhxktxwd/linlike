import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Combobox, type ComboboxOption } from "../src";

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
});
