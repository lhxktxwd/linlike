import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, Tooltip } from "../src";

afterEach(() => {
  vi.useRealTimers();
});

describe("Tooltip", () => {
  it("shows after a 300ms hover delay and links itself to the trigger", async () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="Save changes">
        <Button>Save</Button>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Save" });
    fireEvent.mouseOver(trigger);
    act(() => vi.advanceTimersByTime(299));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1));
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Save changes");
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("shows immediately on focus and closes with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Open command menu">
        <Button>Commands</Button>
      </Tooltip>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name: "Commands" })).toHaveFocus();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Open command menu");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("renders shortcuts with an inverse Kbd", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Command menu" shortcut="⌘ K">
        <Button>Menu</Button>
      </Tooltip>,
    );

    await user.tab();
    const tooltip = screen.getByRole("tooltip");
    const shortcut = within(tooltip).getByText("⌘ K");
    expect(shortcut.tagName).toBe("KBD");
    expect(shortcut).toHaveClass("bg-mg-primary-hover", "text-mg-primary-fg");
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Unavailable" disabled>
        <Button>Save</Button>
      </Tooltip>,
    );

    await user.hover(screen.getByRole("button", { name: "Save" }));
    await user.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
