import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PerformanceJobsProvider } from "./PerformanceJobs";
import { CollectionTransactionTable } from "../collections/CollectionTransactionTable";
import { ReputationReviewsList } from "../reputation/ReputationReviewsList";

const jobs = { 51: { client: "Lucía Fernández", clientId: 3, clientFirstName: "Lucía", conversationId: 30, description: "Recarga de gas", scheduledOn: "2026-11-14T13:00:00Z" } };

describe("PerformanceJobsProvider", () => {
  it("names collections and reviews after the client and day of the job", () => {
    render(
      <PerformanceJobsProvider jobs={jobs}>
        <CollectionTransactionTable transactions={[{ id: 1, verifiedOn: "2026-11-20T12:00:00-03:00", purpose: "service_balance", sellerAmountCents: 4800000, currency: "ARS", serviceProposalId: 41, workOrderId: 51 }]} />
        <ReputationReviewsList reviews={[{ workOrderId: 51, rating: 5, description: "Excelente" }, { workOrderId: 52, rating: 4, description: "" }]} />
      </PerformanceJobsProvider>,
    );

    expect(screen.getAllByText("Lucía Fernández · trabajo del sábado 14 de noviembre")).toHaveLength(2);
    expect(screen.getByText("Lucía Fernández")).toBeInTheDocument();
    expect(screen.getByText("Trabajo del sábado 14 de noviembre")).toBeInTheDocument();
    expect(screen.getByText("Trabajo #52")).toBeInTheDocument();
    expect(screen.getAllByText("$ 48.000")).toHaveLength(2);
  });
});
