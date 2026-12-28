import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InlineMetricsStrip } from "../src";

describe("InlineMetricsStrip", () => {
  it("renders labelled metrics as an accessible list", () => {
    render(
      <InlineMetricsStrip
        ariaLabel="Deployment metrics"
        items={[
          { label: "Requests", value: "12.8k", suffix: "/min" },
          { label: "Error rate", value: "0.42%", tone: "warn" },
        ]}
      />,
    );

    const list = screen.getByRole("list", { name: "Deployment metrics" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Requests12.8k/min");
    expect(rows[1]).toHaveTextContent("Error rate0.42%");
  });

  it("uses tabular numerals and separates items with a border", () => {
    render(
      <InlineMetricsStrip
        items={[
          { label: "Requests", value: "128", tone: "ok" },
          { label: "Latency", value: "42ms" },
        ]}
      />,
    );

    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveClass("border-r", "border-mg-line");
    expect(rows[1]).toHaveClass("last:border-r-0");
    expect(screen.getByText("128")).toHaveClass("font-mono", "tabular-nums");
    expect(screen.getByText("42ms")).toHaveClass("font-mono", "tabular-nums");
    expect(rows[0]?.querySelector('[aria-hidden="true"]')).toHaveClass("bg-mg-ok");
  });
});
