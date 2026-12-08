import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/infrastructure/i18n/translations";
import { PerformanceLoading } from "./PerformanceLoading";

describe("PerformanceLoading", () => {
  it("keeps the performance tabs while announcing the loading section", () => {
    render(<PerformanceLoading session={null} active="reputation" message={t.providerReputation.loading} />);

    expect(screen.getByRole("link", { name: t.providerReputation.reputation })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("status")).toHaveTextContent(t.providerReputation.loading);
    expect(screen.getByTestId("performance-loading")).toHaveAttribute("aria-busy", "true");
  });
});
