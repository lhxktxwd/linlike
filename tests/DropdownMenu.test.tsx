import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, DropdownMenu, type DropdownMenuItem } from "../src";
import { mockRect, rect } from "./floatingTestUtils";

const items: DropdownMenuItem[] = [
  { id: "edit", label: "Edit", shortcut: "E" },
  { id: "duplicate", label: "Duplicate", disabled: true },
  { id: "delete", label: "Delete", danger: true, separatorBefore: true },
];

describe("DropdownMenu", () => {
  it("opens with menu semantics and focuses the menu", async () => {
    const user = userEvent.setup();
    render(<DropdownMenu trigger={<Button>Actions</Button>} items={items} />);

    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    const menu = screen.getByRole("menu", { name: "Menu" });
    await waitFor(() => expect(menu).toHaveFocus());
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", menu.id);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("navigates with arrow keys, skips disabled items, and selects with Enter", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        trigger={<Button>Actions</Button>}
        items={items}
        onSelect={onSelect}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Actions" }));
    const menu = screen.getByRole("menu");
    await waitFor(() => expect(menu).toHaveFocus());
    expect(screen.getByRole("menuitem", { name: /Edit/ })).toHaveAttribute(
      "data-active",
      "true",
    );

    await user.keyboard("{ArrowDown}");
    const deleteItem = screen.getByRole("menuitem", { name: /Delete/ });
    expect(deleteItem).toHaveAttribute("data-active", "true");
    expect(screen.getByRole("menuitem", { name: /Duplicate/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("delete");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("does not select disabled items", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        trigger={<Button>Actions</Button>}
        items={items}
        onSelect={onSelect}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Actions" }));
    const duplicate = screen.getByRole("menuitem", { name: /Duplicate/ });
    await user.click(duplicate);
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("closes on Escape and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DropdownMenu trigger={<Button>Actions</Button>} items={items} />);

    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    await waitFor(() => expect(screen.getByRole("menu")).toHaveFocus());
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
    expect(trigger).toHaveFocus();
  });

  it("renders shortcuts and focus-visible styling on menu items", async () => {
    const user = userEvent.setup();
    render(<DropdownMenu trigger={<Button>Actions</Button>} items={items} />);
    await user.click(screen.getByRole("button", { name: "Actions" }));

    const editItem = screen.getByRole("menuitem", { name: /Edit/ });
    expect(editItem).toHaveClass(
      "focus-visible:outline-none",
      "focus-visible:ring-2",
      "focus-visible:ring-mg-focus",
    );
    expect(screen.getByText("E").tagName).toBe("KBD");
  });

  it("follows nested scroll containers immediately", async () => {
    const user = userEvent.setup();
    let scrollTop = 0;
    render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 120 }}>
        <DropdownMenu trigger={<Button>Actions</Button>} items={items} />
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    const menu = screen.getByRole("menu");
    const anchor = trigger.parentElement;
    const scroller = screen.getByTestId("scroller");
    expect(anchor).not.toBeNull();

    mockRect(anchor!, () =>
      rect({ top: 200 - scrollTop, left: 10, width: 200, height: 30 }),
    );
    mockRect(menu, () => rect({ top: 0, width: 176, height: 120 }));

    scrollTop = 40;
    scroller.scrollTop = scrollTop;
    scroller.dispatchEvent(new Event("scroll"));

    expect(menu.style.top).toBe("194px");
    expect(menu.style.left).toBe("34px");
  });

  it("closes when its anchor is clipped by a scroll container", async () => {
    const user = userEvent.setup();
    let scrollTop = 0;
    render(
      <div data-testid="scroller" style={{ overflowY: "auto", height: 120 }}>
        <DropdownMenu trigger={<Button>Actions</Button>} items={items} />
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    const menu = screen.getByRole("menu");
    const anchor = trigger.parentElement;
    const scroller = screen.getByTestId("scroller");
    expect(anchor).not.toBeNull();

    mockRect(scroller, () =>
      rect({ top: 40, left: 0, width: 300, height: 160 }),
    );
    mockRect(anchor!, () =>
      rect({ top: 100 - scrollTop, left: 10, width: 200, height: 30 }),
    );
    mockRect(menu, () => rect({ top: 0, width: 176, height: 120 }));

    act(() => {
      scrollTop = 120;
      scroller.scrollTop = scrollTop;
      scroller.dispatchEvent(new Event("scroll"));
    });

    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });
});
