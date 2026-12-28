import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Toast, ToastProvider } from "../src";

describe("Toast", () => {
  it("exposes an accessible notifications region", () => {
    render(
      <ToastProvider>
        <div>App</div>
      </ToastProvider>,
    );
    expect(
      screen.getByRole("region", { name: "Notifications" }),
    ).toBeInTheDocument();
  });

  it("renders a semantic status toast without a filled color surface", () => {
    render(
      <Toast
        title="Workload saved"
        description="WRK-2048 updated."
        tone="ok"
        onClose={() => undefined}
      />,
    );
    const toast = screen.getByRole("status");
    expect(toast).toHaveTextContent("Workload saved");
    expect(toast).toHaveClass("bg-mg-surface");
  });
});
