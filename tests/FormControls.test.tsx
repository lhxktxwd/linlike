import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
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
import { mockRect, rect } from "./floatingTestUtils";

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
  it("opens a custom listbox, selects an option, and reports changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Select aria-label="Region" defaultValue="us-east" onChange={onChange}>
        <option value="us-east">US East</option>
        <option value="eu-west">EU West</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Region" });
    expect(select.tagName).toBe("BUTTON");
    expect(select).toHaveAttribute("aria-haspopup", "listbox");
    expect(select).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.click(select);
    expect(select).toHaveAttribute("aria-expanded", "true");
    const listbox = screen.getByRole("listbox", { name: "Region" });
    expect(select).toHaveAttribute("aria-controls", listbox.id);
    expect(screen.getAllByRole("option")).toHaveLength(2);

    const selected = screen.getByRole("option", { name: "US East" });
    const next = screen.getByRole("option", { name: "EU West" });
    expect(selected).toHaveAttribute("aria-selected", "true");
    expect(selected.querySelector("svg")).toBeInTheDocument();
    expect(next).toHaveAttribute("aria-selected", "false");

    await user.click(next);
    expect(select).toHaveTextContent("EU West");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]?.target.value).toBe("eu-west");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
    expect(select).toHaveFocus();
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
    await user.click(select);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(select).toHaveTextContent("Production");
  });

  it("renders a muted placeholder option and keeps label association", async () => {
    const user = userEvent.setup();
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
    expect(select).toHaveTextContent("Select environment");
    expect(select).toHaveAttribute("data-placeholder", "true");
    expect(select.firstElementChild).toHaveClass("text-mg-ink-muted");

    await user.click(select);
    expect(
      screen.getByRole("option", { name: "Select environment" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("supports Enter, Space, arrows, Home/End, and Escape", async () => {
    const user = userEvent.setup();
    render(
      <Select aria-label="Environment" defaultValue="production">
        <option value="production">Production</option>
        <option value="staging">Staging</option>
        <option value="preview">Preview</option>
      </Select>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    await user.tab();
    expect(select).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(select).toHaveAttribute("aria-expanded", "true");
    expect(select).toHaveFocus();

    const selected = screen.getByRole("option", { name: "Production" });
    const staging = screen.getByRole("option", { name: "Staging" });
    const preview = screen.getByRole("option", { name: "Preview" });
    expect(select).toHaveAttribute("aria-activedescendant", selected.id);

    await user.keyboard("{ArrowDown}");
    expect(select).toHaveAttribute("aria-activedescendant", staging.id);
    await user.keyboard("{End}");
    expect(select).toHaveAttribute("aria-activedescendant", preview.id);
    await user.keyboard("{Home}");
    expect(select).toHaveAttribute("aria-activedescendant", selected.id);
    await user.keyboard("{ArrowDown}{Enter}");

    expect(select).toHaveTextContent("Staging");
    expect(select).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    await user.keyboard(" ");
    expect(select).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(select).toHaveAttribute("aria-expanded", "false");
    expect(select).toHaveFocus();
  });

  it("closes on Tab and moves focus to the next control", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Select aria-label="Environment" defaultValue="production">
          <option value="production">Production</option>
          <option value="staging">Staging</option>
        </Select>
        <button type="button">After select</button>
      </>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Tab}");
    expect(screen.getByRole("button", { name: "After select" })).toHaveFocus();
    expect(select).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("shares trigger and floating tokens with Combobox", async () => {
    const user = userEvent.setup();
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

    await user.click(select);
    const selectListbox = screen.getByRole("listbox", { name: "Environment" });
    const selectSurface = selectListbox.closest(".mg-float");
    const selectOption = screen.getByRole("option", { name: "Production" });
    const selectOptionClasses = Array.from(selectOption.classList);
    expect(selectSurface).toHaveClass(
      "rounded-control-lg",
      "bg-mg-surface",
      "shadow-mg-pod",
    );
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    await user.click(combobox);
    const comboboxListbox = screen.getByRole("listbox", { name: "Runtime" });
    const comboboxSurface = comboboxListbox.closest(".mg-float");
    const comboboxOption = screen.getByRole("option", { name: "Node 24" });
    for (const surface of [selectSurface, comboboxSurface]) {
      expect(surface).toHaveClass(
        "rounded-control-lg",
        "bg-mg-surface",
        "shadow-mg-pod",
      );
    }
    for (const token of [
      "min-h-7",
      "rounded-control",
      "px-2",
      "py-1",
      "text-mg-base",
      "bg-mg-shell-hover",
      "text-mg-ink",
      "font-medium",
    ]) {
      expect(selectOptionClasses).toContain(token);
      expect(comboboxOption).toHaveClass(token);
    }
  });

  it("stays aligned when a nested scroll container moves", async () => {
    const user = userEvent.setup();
    let scrollTop = 0;
    render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 120 }}>
        <Select aria-label="Environment" defaultValue="production">
          <option value="production">Production</option>
          <option value="staging">Staging</option>
        </Select>
      </div>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    const scroller = screen.getByTestId("scroller");
    await user.click(select);
    const listbox = screen.getByRole("listbox", { name: "Environment" });
    const surface = listbox.closest<HTMLElement>(".mg-float");
    expect(surface).not.toBeNull();

    mockRect(select, () =>
      rect({ top: 200 - scrollTop, left: 10, width: 200, height: 30 }),
    );
    mockRect(surface!, () => rect({ top: 0, width: 200, height: 160 }));

    scrollTop = 40;
    scroller.scrollTop = scrollTop;
    scroller.dispatchEvent(new Event("scroll"));

    expect(surface!.style.top).toBe("194px");
    expect(surface!.style.width).toBe("200px");
  });

  it("closes when its anchor is clipped by a scroll container", async () => {
    const user = userEvent.setup();
    let scrollTop = 0;
    render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 120 }}>
        <Select aria-label="Environment" defaultValue="production">
          <option value="production">Production</option>
          <option value="staging">Staging</option>
        </Select>
      </div>,
    );

    const select = screen.getByRole("combobox", { name: "Environment" });
    const scroller = screen.getByTestId("scroller");
    await user.click(select);
    const listbox = screen.getByRole("listbox", { name: "Environment" });
    const surface = listbox.closest<HTMLElement>(".mg-float");
    expect(surface).not.toBeNull();

    mockRect(scroller, () =>
      rect({ top: 40, left: 0, width: 300, height: 160 }),
    );
    mockRect(select, () =>
      rect({ top: 100 - scrollTop, left: 10, width: 200, height: 30 }),
    );
    mockRect(surface!, () => rect({ top: 0, width: 200, height: 160 }));

    act(() => {
      scrollTop = 120;
      scroller.scrollTop = scrollTop;
      scroller.dispatchEvent(new Event("scroll"));
    });

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
    expect(select).toHaveAttribute("aria-expanded", "false");
  });
});
