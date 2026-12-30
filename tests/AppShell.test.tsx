import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  AppShell,
  IconRail,
  InsetCanvas,
  Sidebar,
  type SidebarNavGroup,
} from "../src";

const groups: SidebarNavGroup[] = [
  {
    label: "Workspace",
    items: [
      { id: "workbench", label: "Workbench", badge: "12" },
      { id: "deployments", label: "Deployments" },
    ],
  },
];

describe("IconRail", () => {
  it("marks the active item and reports navigation clicks", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <IconRail
        activeId="workbench"
        items={[
          { id: "workbench", label: "Workbench", icon: <span>W</span> },
          { id: "billing", label: "Billing", icon: <span>B</span> },
        ]}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Workbench" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Billing" })).not.toHaveAttribute(
      "aria-current",
    );
    await user.click(screen.getByRole("button", { name: "Billing" }));
    expect(onSelect).toHaveBeenCalledWith("billing");
  });
});

describe("Sidebar", () => {
  it("marks the active item and reports navigation clicks", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Sidebar
        groups={groups}
        activeId="workbench"
        onSelect={onSelect}
        title="Acme Cloud"
      />,
    );

    expect(screen.getByRole("navigation", { name: "Workspace navigation" })).toBeInTheDocument();
    expect(screen.getByText("Acme Cloud")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Workbench/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const scrollContainer = screen
      .getByRole("button", { name: /Workbench/ })
      .closest("div.overflow-y-auto");
    expect(scrollContainer).toHaveClass("overflow-y-auto", "p-[3px]");
    expect(screen.getByRole("button", { name: /Workbench/ })).toHaveClass(
      "ring-1",
      "ring-mg-line",
      "focus-visible:ring-2",
    );
    await user.click(screen.getByRole("button", { name: "Deployments" }));
    expect(onSelect).toHaveBeenCalledWith("deployments");
  });

  it("collapses and expands through its accessible controls", async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(
      <Sidebar groups={groups} onCollapsedChange={onCollapsedChange} />,
    );

    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();
    expect(screen.queryByText("Workbench")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: /Workbench/ })).toBeInTheDocument();
  });
});

describe("InsetCanvas and AppShell", () => {
  it("renders content inside the inset canvas", () => {
    render(
      <InsetCanvas aria-label="Workspace canvas" data-testid="canvas">
        <div>Canvas content</div>
      </InsetCanvas>,
    );
    const canvas = screen.getByTestId("canvas");
    expect(canvas).toHaveAttribute("aria-label", "Workspace canvas");
    expect(canvas).toHaveClass("rounded-canvas", "border-mg-line", "bg-mg-surface");
    expect(canvas).toHaveTextContent("Canvas content");
  });

  it("composes rail, sidebar, and inset canvas", () => {
    render(
      <AppShell
        rail={<nav aria-label="Rail">Rail content</nav>}
        sidebar={<nav aria-label="Sidebar">Sidebar content</nav>}
      >
        <main>Main content</main>
      </AppShell>,
    );

    expect(screen.getByRole("navigation", { name: "Rail" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sidebar" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Main content");
  });
});
