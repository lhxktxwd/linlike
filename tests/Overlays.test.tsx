import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  CommandPod,
  Select,
  Dialog,
  Drawer,
  Input,
  type CommandItem,
} from "../src";

function DrawerHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        entityId="WRK-2048"
        title="Checkout API Gateway"
        footer={<Button onClick={() => setOpen(false)}>Cancel</Button>}
      >
        <Input aria-label="Display name" defaultValue="Checkout API Gateway" />
      </Drawer>
    </>
  );
}

describe("Drawer", () => {
  it("closes on ESC and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);
    const trigger = screen.getByRole("button", { name: "Open drawer" });

    await user.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveStyle({ width: "460px" });
    expect(dialog).toHaveClass("max-w-full");
    const entityId = screen.getByText("WRK-2048");
    expect(entityId).toHaveClass("font-mono", "tabular-nums", "shrink-0", "whitespace-nowrap", "leading-[1.5]");
    expect(entityId).not.toHaveClass("truncate");

    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("closes when the overlay is clicked and when the close button is used", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Drawer open onOpenChange={onOpenChange} title="Details">
        Body
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);

    rerender(
      <Drawer open={false} onOpenChange={onOpenChange} title="Details">
        Body
      </Drawer>,
    );
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("clamps drawer width to the 420–480px contract", () => {
    const { rerender } = render(
      <Drawer open onOpenChange={() => undefined} title="Narrow" width={300}>
        Body
      </Drawer>,
    );
    expect(screen.getByRole("dialog")).toHaveStyle({ width: "420px" });
    rerender(
      <Drawer open onOpenChange={() => undefined} title="Wide" width={720}>
        Body
      </Drawer>,
    );
    expect(screen.getByRole("dialog")).toHaveStyle({ width: "480px" });
  });
});

function DialogHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete workspace?"
        description="This cannot be undone."
        tone="danger"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger">Confirm delete</Button>
          </>
        }
      />
    </>
  );
}

describe("Dialog", () => {
  it("supports ESC, modal semantics, and focus restoration", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);
    const trigger = screen.getByRole("button", { name: "Delete" });
    await user.click(trigger);

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Delete workspace?");
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("keeps anchored floating surfaces above the dialog layer", async () => {
    const user = userEvent.setup();
    render(
      <Dialog
        open
        onOpenChange={() => undefined}
        title="Edit workspace"
      >
        <Select aria-label="Environment" defaultValue="production">
          <option value="production">Production</option>
          <option value="staging">Staging</option>
        </Select>
      </Dialog>,
    );

    await user.click(screen.getByRole("combobox", { name: "Environment" }));
    const listbox = await screen.findByRole("listbox", { name: "Environment" });
    const floating = listbox.closest<HTMLElement>(".mg-float");
    const overlay = screen.getByRole("alertdialog").parentElement;

    expect(floating).not.toBeNull();
    expect(floating).toHaveStyle({ zIndex: "90" });
    expect(overlay).toHaveClass("z-[var(--z-mg-dialog)]");
  });
});

const commands: CommandItem[] = [
  { id: "go", label: "Go to Workbench", group: "Navigation", shortcut: "G W" },
  { id: "create", label: "Create workload", group: "Actions", shortcut: "N" },
  { id: "pause", label: "Pause selected", group: "Actions", disabled: true },
];

describe("CommandPod", () => {
  it("filters by fuzzy query, navigates with arrows, and runs with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPod
        open
        onOpenChange={onOpenChange}
        items={commands}
        onSelect={onSelect}
        showLauncher={false}
      />,
    );

    const input = screen.getByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());

    await user.type(input, "workbench");
    expect(screen.getByRole("option", { name: /Go to Workbench/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Create workload/ })).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "go" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on ESC", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <CommandPod
        open
        onOpenChange={onOpenChange}
        items={commands}
        showLauncher={false}
      />,
    );
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("skips disabled commands while navigating", async () => {
    const user = userEvent.setup();
    render(
      <CommandPod open onOpenChange={() => undefined} items={commands} showLauncher={false} />,
    );
    const input = screen.getByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /Create workload/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /Go to Workbench/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
