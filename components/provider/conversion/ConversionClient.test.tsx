import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConversionClient } from "./ConversionClient";
import type { ProviderConversion } from "@/domain/provider/conversion";
import type { ConversionQuery } from "@/domain/provider/conversion-query";
import { t } from "@/infrastructure/i18n/translations";

const mockConversion: ProviderConversion = {
  period: {
    from: "2026-08-01T00:00:00-03:00",
    to: "2026-08-31T00:00:00-03:00",
    timeZone: "America/Argentina/Buenos_Aires",
  },
  observedAt: "2026-09-15T10:30:00-03:00",
  proposals: {
    stages: { issued: 10, contracted: 6, reported: 4, paid: 2 },
    rates: {
      contracted: {
        cohort: { numerator: 6, denominator: 10, percentage: 60 },
        previousStage: { numerator: 6, denominator: 10, percentage: 60 },
      },
      reported: {
        cohort: { numerator: 4, denominator: 10, percentage: 40 },
        previousStage: { numerator: 4, denominator: 6, percentage: 66.67 },
      },
      paid: {
        cohort: { numerator: 2, denominator: 10, percentage: 20 },
        previousStage: { numerator: 2, denominator: 4, percentage: 50 },
      },
    },
    uncontracted: 4,
  },
  requests: {
    received: 15,
    accepted: 10,
    pending: 2,
    acceptanceRate: { numerator: 10, denominator: 15, percentage: 66.67 },
  },
};

describe("ConversionClient", () => {
  it("renders loading state when initialPending is true", () => {
    render(<ConversionClient initialPending />);
    expect(screen.getByRole("status")).toHaveTextContent(t.providerConversion.loading);
  });

  it("renders error view and supports retry when initialResult is unsuccessful", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn().mockResolvedValue({
      success: true,
      data: mockConversion,
    });

    render(
      <ConversionClient
        initialResult={{ success: false, error: "Error de prueba" }}
        getConversionAction={mockAction}
      />
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Error de prueba");

    const retryBtn = screen.getByRole("button", { name: t.providerConversion.retry });
    await user.click(retryBtn);

    expect(mockAction).toHaveBeenCalled();
    expect(await screen.findByTestId("funnel-stage-issued")).toBeInTheDocument();
  });

  it("renders funnel directly when initialResult is successful", () => {
    render(<ConversionClient initialResult={{ success: true, data: mockConversion }} />);
    expect(screen.getByTestId("funnel-stage-issued")).toBeInTheDocument();
    expect(screen.getByTestId("conversion-period")).toBeInTheDocument();
  });

  it("updates funnel data when new date filters are applied", async () => {
    const user = userEvent.setup();
    const updatedData: ProviderConversion = {
      ...mockConversion,
      period: {
        from: "2026-06-01T00:00:00-03:00",
        to: "2026-07-01T00:00:00-03:00",
        timeZone: "America/Argentina/Buenos_Aires",
      },
      proposals: {
        ...mockConversion.proposals,
        stages: { issued: 25, contracted: 15, reported: 10, paid: 5 },
      },
    };
    const mockAction = vi.fn().mockResolvedValue({
      success: true,
      data: updatedData,
    });

    render(
      <ConversionClient
        initialResult={{ success: true, data: mockConversion }}
        getConversionAction={mockAction}
      />
    );

    const fromInput = screen.getByLabelText(t.providerConversion.from);
    const throughInput = screen.getByLabelText(t.providerConversion.through);
    const submitBtn = screen.getByRole("button", { name: t.providerConversion.applyFilters });

    await user.clear(fromInput);
    await user.type(fromInput, "2026-06-01");
    await user.clear(throughInput);
    await user.type(throughInput, "2026-06-30");
    await user.click(submitBtn);

    expect(mockAction).toHaveBeenCalledWith({
      from: "2026-06-01T00:00:00-03:00",
      to: "2026-07-01T00:00:00-03:00",
    });
    expect(await screen.findByText("25")).toBeInTheDocument();
  });

  it("displays failed range in error view when query fails and retries with same query", async () => {
    const user = userEvent.setup();
    const updatedData: ProviderConversion = {
      ...mockConversion,
      period: {
        from: "2026-06-01T00:00:00-03:00",
        to: "2026-07-01T00:00:00-03:00",
        timeZone: "America/Argentina/Buenos_Aires",
      },
      proposals: {
        ...mockConversion.proposals,
        stages: { issued: 25, contracted: 15, reported: 10, paid: 5 },
      },
    };
    const mockAction = vi
      .fn()
      .mockResolvedValueOnce({
        success: false,
        error: t.providerConversion.error,
      })
      .mockResolvedValueOnce({
        success: true,
        data: updatedData,
      });

    render(
      <ConversionClient
        initialResult={{ success: true, data: mockConversion }}
        getConversionAction={mockAction}
      />
    );

    const fromInput = screen.getByLabelText(t.providerConversion.from);
    const throughInput = screen.getByLabelText(t.providerConversion.through);
    const submitBtn = screen.getByRole("button", { name: t.providerConversion.applyFilters });

    await user.clear(fromInput);
    await user.type(fromInput, "2026-06-01");
    await user.clear(throughInput);
    await user.type(throughInput, "2026-06-30");
    await user.click(submitBtn);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(t.providerConversion.error);
    const failedRange = screen.getByTestId("conversion-failed-range");
    expect(failedRange).toBeInTheDocument();
    expect(failedRange).toHaveTextContent("1/6/26");
    expect(failedRange).toHaveTextContent("30/6/26");

    const retryBtn = screen.getByRole("button", { name: t.providerConversion.retry });
    await user.click(retryBtn);

    expect(mockAction).toHaveBeenLastCalledWith({
      from: "2026-06-01T00:00:00-03:00",
      to: "2026-07-01T00:00:00-03:00",
    });
    expect(await screen.findByText("25")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("preserves latest query result and ignores late response from earlier query", async () => {
    const user = userEvent.setup();
    const data1: ProviderConversion = {
      ...mockConversion,
      period: { from: "2026-05-01T00:00:00-03:00", to: "2026-06-01T00:00:00-03:00", timeZone: "America/Argentina/Buenos_Aires" },
      proposals: { ...mockConversion.proposals, stages: { issued: 99, contracted: 9, reported: 5, paid: 1 } },
    };
    const data2: ProviderConversion = {
      ...mockConversion,
      period: { from: "2026-06-01T00:00:00-03:00", to: "2026-07-01T00:00:00-03:00", timeZone: "America/Argentina/Buenos_Aires" },
      proposals: { ...mockConversion.proposals, stages: { issued: 25, contracted: 15, reported: 10, paid: 5 } },
    };

    let resolveSlowQuery!: (value: { success: true; data: ProviderConversion }) => void;
    const slowPromise = new Promise<{ success: true; data: ProviderConversion }>((resolve) => {
      resolveSlowQuery = resolve;
    });

    const mockAction = vi.fn().mockImplementation((query?: ConversionQuery) => {
      if (query?.from?.includes("2026-05-01")) return slowPromise;
      return Promise.resolve({ success: true, data: data2 });
    });

    render(<ConversionClient initialResult={{ success: true, data: mockConversion }} getConversionAction={mockAction} />);

    const fromInput = screen.getByLabelText(t.providerConversion.from);
    const throughInput = screen.getByLabelText(t.providerConversion.through);
    const submitBtn = screen.getByRole("button", { name: t.providerConversion.applyFilters });

    await user.clear(fromInput);
    await user.type(fromInput, "2026-05-01");
    await user.clear(throughInput);
    await user.type(throughInput, "2026-05-31");
    await user.click(submitBtn);
    expect(screen.getByRole("status")).toHaveTextContent(t.providerConversion.loading);
    expect(screen.getByRole("status").parentElement).toHaveAttribute("aria-busy", "true");
    expect(submitBtn).not.toBeDisabled();

    await user.clear(fromInput);
    await user.type(fromInput, "2026-06-01");
    await user.clear(throughInput);
    await user.type(throughInput, "2026-06-30");
    await user.click(submitBtn);

    expect(await screen.findByText("25")).toBeInTheDocument();
    expect(screen.getByTestId("conversion-period")).toHaveTextContent("1/6/26");

    resolveSlowQuery({ success: true, data: data1 });

    expect(screen.getByTestId("conversion-period")).toHaveTextContent("1/6/26");
    expect(screen.queryByText("99")).not.toBeInTheDocument();
  });
});

