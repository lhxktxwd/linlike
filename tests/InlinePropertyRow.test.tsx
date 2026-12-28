import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InlinePropertyRow } from "../src";

describe("InlinePropertyRow", () => {
  it("enters edit mode on click and focuses the field", async () => {
    const user = userEvent.setup();
    render(
      <InlinePropertyRow
        label="Display name"
        defaultValue="Checkout API"
      />,
    );

    const edit = screen.getByRole("button", { name: "Edit Display name" });
    expect(edit).toHaveTextContent("Checkout API");
    expect(edit.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(edit.querySelector("span:last-child")).toHaveClass(
      "opacity-0",
      "group-hover:opacity-100",
    );

    await user.click(edit);
    const input = screen.getByRole("textbox", { name: "Display name" });
    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveValue("Checkout API");
  });

  it("submits with Enter and reports the changed value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InlinePropertyRow
        label="Owner"
        defaultValue="platform"
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit Owner" }));
    const input = screen.getByRole("textbox", { name: "Owner" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.clear(input);
    await user.type(input, "payments{Enter}");

    expect(onValueChange).toHaveBeenCalledWith("payments");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Owner" })).toHaveTextContent(
      "payments",
    );
  });

  it("shows validation feedback and keeps editing until valid", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InlinePropertyRow
        label="Slug"
        defaultValue="checkout"
        validate={(value) => (value.trim() ? undefined : "Slug is required.")}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit Slug" }));
    const input = screen.getByRole("textbox", { name: "Slug" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.clear(input);
    await user.keyboard("{Enter}");

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Slug is required.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", alert.id);
    expect(onValueChange).not.toHaveBeenCalled();

    await user.type(input, "billing{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("billing");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("cancels with Escape and restores the previous value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InlinePropertyRow
        label="Region"
        defaultValue="us-east"
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit Region" }));
    const input = screen.getByRole("textbox", { name: "Region" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.clear(input);
    await user.type(input, "eu-west{Escape}");

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Region" })).toHaveTextContent(
      "us-east",
    );
  });

  it("commits changes on blur and supports multiline control", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <InlinePropertyRow
        label="Notes"
        defaultValue="Initial"
        multiline
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit Notes" }));
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    await waitFor(() => expect(textarea).toHaveFocus());
    expect(textarea.tagName).toBe("TEXTAREA");
    await user.clear(textarea);
    await user.type(textarea, "Updated");
    await user.tab();
    expect(onValueChange).toHaveBeenCalledWith("Updated");
  });

  it("is non-interactive when disabled or read-only", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <InlinePropertyRow label="ID" defaultValue="WRK-2048" disabled />,
    );

    const disabled = screen.getByRole("button", { name: "Edit ID" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    rerender(<InlinePropertyRow label="ID" value="WRK-2048" editable={false} />);
    expect(screen.queryByRole("button", { name: "Edit ID" })).not.toBeInTheDocument();
    expect(screen.getByText("WRK-2048")).toBeInTheDocument();
  });
});
