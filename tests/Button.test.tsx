import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src";

describe("Button", () => {
  it("renders the graphite primary variant by default size", () => {
    render(<Button variant="primary">Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveClass("bg-mg-primary", "text-mg-primary-fg", "h-control");
    expect(button).toHaveAttribute("type", "button");
  });

  it.each([
    ["primary", "bg-mg-primary"],
    ["secondary", "bg-mg-surface"],
    ["ghost", "bg-transparent"],
    ["danger", "text-mg-err"],
  ] as const)("applies the %s variant", (variant, expectedClass) => {
    render(<Button variant={variant}>Action</Button>);
    expect(screen.getByRole("button", { name: "Action" })).toHaveClass(expectedClass);
  });

  it("supports the sm size and forwards refs", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(
      <Button ref={ref} size="sm">
        Compact
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Compact" });
    expect(button).toHaveClass("h-control-sm");
    expect(ref.current).toBe(button);
  });

  it("is disabled, inert, and non-interactive when disabled", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    expect(button).toHaveClass("disabled:opacity-45", "disabled:pointer-events-none");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is disabled while loading and exposes aria-busy", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Saving" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
