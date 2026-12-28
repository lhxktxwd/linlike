import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, PageHeader } from "../src";

describe("PageHeader", () => {
  it("renders breadcrumbs with links, actions, and current-page semantics", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <PageHeader
        breadcrumbs={[
          { label: "Workspaces", href: "/workspaces" },
          { label: "Production", onClick: onNavigate },
          { label: "Workloads", current: true },
        ]}
        actions={<Button>Create workload</Button>}
      />,
    );

    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(screen.getByRole("link", { name: "Workspaces" })).toHaveAttribute(
      "href",
      "/workspaces",
    );
    await user.click(screen.getByRole("button", { name: "Production" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Workloads")).toHaveAttribute("aria-current", "page");
    expect(breadcrumb).toHaveTextContent("WorkspacesProductionWorkloads");
    expect(screen.getByRole("button", { name: "Create workload" })).toBeInTheDocument();
  });

  it("renders a title and leading content when breadcrumbs are absent", () => {
    render(
      <PageHeader
        leading={<span>Icon</span>}
        title="Deployment details"
        actions={<Button>Redeploy</Button>}
      />,
    );

    expect(screen.getByText("Icon")).toBeInTheDocument();
    expect(screen.getByText("Deployment details")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Breadcrumb" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Redeploy" })).toBeInTheDocument();
  });
});
