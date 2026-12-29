import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  Checkbox,
  Combobox,
  Kbd,
  Select,
  StatusDot,
  Switch,
} from "../src";

describe("Badge", () => {
  it("renders the neutral soft badge without a dot by default", () => {
    render(<Badge>Draft</Badge>);
    const badge = screen.getByText("Draft");
    expect(badge).toHaveClass("border", "bg-mg-shell", "text-mg-sm");
    expect(badge.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
  });

  it("supports soft and plain variants", () => {
    const { rerender } = render(<Badge variant="soft">Status</Badge>);
    expect(screen.getByText("Status")).toHaveClass("border-mg-line", "bg-mg-shell");

    rerender(<Badge variant="plain">Status</Badge>);
    expect(screen.getByText("Status")).toHaveClass("bg-transparent", "px-0");
  });

  it("shows a tone dot for semantic tones and allows it to be hidden", () => {
    const { rerender } = render(
      <Badge tone="ok" dot>
        Healthy
      </Badge>,
    );
    let badge = screen.getByText("Healthy");
    let dot = badge.querySelector('[aria-hidden="true"]');
    expect(dot).toHaveClass("size-1.5", "rounded-pill", "bg-mg-ok");

    rerender(<Badge tone="err" dot={false}>Failed</Badge>);
    badge = screen.getByText("Failed");
    dot = badge.querySelector('[aria-hidden="true"]');
    expect(dot).not.toBeInTheDocument();
  });
});

describe("Checkbox", () => {
  it("checks and unchecks with keyboard and mouse", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="Enable audit log"
        description="Keep a record of changes."
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Enable audit log" });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);

    await user.keyboard(" ");
    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("exposes indeterminate, invalid, label, and description semantics", () => {
    render(
      <Checkbox
        label="Select all rows"
        description="Some rows are selected."
        error="Choose at least one row."
        indeterminate
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Select all rows" });
    const description = screen.getByText("Some rows are selected.");
    const message = screen.getByRole("alert");
    expect(checkbox).toHaveProperty("indeterminate", true);
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(checkbox).toHaveAccessibleDescription(
      "Some rows are selected. Choose at least one row.",
    );
    expect(checkbox.getAttribute("aria-describedby")).toContain(description.id);
    expect(checkbox.getAttribute("aria-describedby")).toContain(message.id);
    expect(checkbox.closest("label")).toHaveClass("cursor-pointer");
  });

  it("does not toggle or call callbacks when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="Locked setting"
        disabled
        onCheckedChange={onCheckedChange}
      />,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Locked setting" });
    expect(checkbox).toBeDisabled();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});

describe("Switch", () => {
  it("exposes switch semantics and toggles on click", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Switch
        label="Require approval"
        description="Block releases until approved."
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("switch", { name: "Require approval" });
    expect(control).not.toBeChecked();
    expect(control).toHaveAccessibleDescription("Block releases until approved.");

    await user.click(control);
    expect(control).toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("shows invalid feedback and associates it with the switch", () => {
    render(
      <Switch
        label="Public access"
        error="Public access requires approval."
        invalid
      />,
    );

    const control = screen.getByRole("switch", { name: "Public access" });
    const message = screen.getByRole("alert");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-describedby", message.id);
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Switch label="Managed elsewhere" disabled onCheckedChange={onCheckedChange} />,
    );

    const control = screen.getByRole("switch", { name: "Managed elsewhere" });
    expect(control).toBeDisabled();
    await user.click(control);
    expect(control).not.toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});

describe("StatusDot", () => {
  it.each([
    ["ok", "bg-mg-ok"],
    ["warn", "bg-mg-warn"],
    ["info", "bg-mg-info"],
    ["err", "bg-mg-err"],
    ["neutral", "bg-mg-ink-3"],
  ] as const)("renders the %s tone with a 6px dot", (tone, expectedClass) => {
    const { container } = render(<StatusDot tone={tone} label={tone} />);
    const dot = container.querySelector('[aria-hidden="true"]');
    expect(dot).toHaveClass("size-1.5", "rounded-pill", expectedClass);
    expect(screen.getByText(tone)).toBeInTheDocument();
  });

  it("supports the pulse state", () => {
    const { container } = render(<StatusDot tone="ok" pulse label="Live" />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass("animate-pulse");
  });
});

describe("Kbd", () => {
  it.each([
    ["default", "bg-mg-surface-subtle", "text-mg-ink-2"],
    ["inverse", "bg-mg-primary-hover", "text-mg-primary-fg"],
  ] as const)("renders the %s tone", (tone, backgroundClass, textClass) => {
    render(<Kbd tone={tone}>K</Kbd>);
    expect(screen.getByText("K")).toHaveClass(
      "font-mono",
      "tabular-nums",
      backgroundClass,
      textClass,
    );
  });
});

describe("Select", () => {
  it("renders options and reports changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Select aria-label="Region" defaultValue="us-east" onChange={onChange}>
        <option value="us-east">US East</option>
        <option value="eu-west">EU West</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Region" });
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await user.selectOptions(select, "eu-west");
    expect(select).toHaveValue("eu-west");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("exposes invalid and hint semantics", () => {
    render(
      <Select aria-label="Plan" error="Choose a plan." invalid hint="Required for billing.">
        <option value="pro">Pro</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Plan" });
    const message = screen.getByRole("alert");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAttribute("aria-describedby", message.id);
    expect(select).toHaveClass("border-mg-err", "bg-mg-err-bg");
    expect(message).toHaveTextContent("Choose a plan.");
  });

  it("renders and blocks interaction when disabled", async () => {
    const user = userEvent.setup();
    render(
      <Select aria-label="Environment" disabled defaultValue="prod">
        <option value="prod">Production</option>
        <option value="dev">Development</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    expect(select).toBeDisabled();
    await user.selectOptions(select, "dev");
    expect(select).toHaveValue("prod");
  });

  it("renders a muted placeholder option and keeps label association", () => {
    render(
      <>
        <label htmlFor="environment">Environment</label>
        <Select id="environment" placeholder="Select environment">
          <option value="production">Production</option>
          <option value="staging">Staging</option>
        </Select>
      </>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    expect(select).toHaveValue("");
    expect(select).toHaveAttribute("data-placeholder", "true");
    expect(select).toHaveClass("mg-select");
    expect(screen.getByRole("option", { name: "Select environment" })).toBeDisabled();
  });

  it("is keyboard focusable like the native control", async () => {
    const user = userEvent.setup();
    render(
      <Select aria-label="Environment" defaultValue="production">
        <option value="production">Production</option>
        <option value="staging">Staging</option>
      </Select>,
    );

    await user.tab();
    expect(screen.getByRole("combobox", { name: "Environment" })).toHaveFocus();
  });

  it("shares trigger tokens with Combobox", () => {
    render(
      <>
        <Select aria-label="Environment" defaultValue="production">
          <option value="production">Production</option>
        </Select>
        <Combobox
          aria-label="Runtime"
          value="node"
          options={[{ value: "node", label: "Node 24" }]}
        />
      </>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    const combobox = screen.getByRole("combobox", { name: "Runtime" });
    for (const token of [
      "h-control",
      "rounded-control",
      "border-mg-line-default",
      "bg-mg-surface",
      "text-mg-base",
      "hover:border-mg-line-strong",
      "focus:ring-mg-line-strong/25",
    ]) {
      expect(select).toHaveClass(token);
      expect(combobox).toHaveClass(token);
    }
  });
});
