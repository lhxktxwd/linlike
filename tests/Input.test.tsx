import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input, Textarea } from "../src";

describe("Input", () => {
  it("renders an invalid state with an inline 12px validation message", () => {
    render(<Input aria-label="Workspace name" invalid error="Name is required." />);
    const input = screen.getByRole("textbox", { name: "Workspace name" });
    const message = screen.getByRole("alert");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveClass("border-mg-err", "bg-mg-err-bg");
    expect(message).toHaveTextContent("Name is required.");
    expect(message).toHaveClass("text-mg-sm", "text-mg-err");
    expect(input).toHaveAttribute("aria-describedby", message.id);
  });

  it("derives invalid from an error prop even when invalid is omitted", () => {
    render(<Input aria-label="Email" error="Enter a valid email." />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email.");
  });

  it("renders valid helper text without aria-invalid", () => {
    render(<Input aria-label="Slug" hint="Lowercase letters only." />);
    const input = screen.getByRole("textbox", { name: "Slug" });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveClass("border-mg-err");
    expect(screen.getByText("Lowercase letters only.")).toHaveClass("text-mg-ink-muted");
  });

  it("accepts typing and applies mono + tabular numerals when requested", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Workload ID" mono />);
    const input = screen.getByRole("textbox", { name: "Workload ID" });
    expect(input).toHaveClass("font-mono", "tabular-nums");
    await user.type(input, "WRK-2048");
    expect(input).toHaveValue("WRK-2048");
  });

  it("renders a disabled input with subtle disabled styling", () => {
    render(<Input aria-label="Locked" disabled defaultValue="WRK-2048" />);
    const input = screen.getByRole("textbox", { name: "Locked" });
    expect(input).toBeDisabled();
    expect(input).toHaveClass("disabled:bg-mg-surface-subtle", "disabled:text-mg-ink-muted");
  });
});

describe("Textarea", () => {
  it("renders invalid state and inline message", () => {
    render(<Textarea aria-label="Notes" invalid error="Notes are too long." />);
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(textarea).toHaveClass("border-mg-err", "bg-mg-err-bg");
    expect(screen.getByRole("alert")).toHaveTextContent("Notes are too long.");
  });
});
