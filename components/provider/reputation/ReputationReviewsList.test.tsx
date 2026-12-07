import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReputationReviewsList } from "./ReputationReviewsList";
import { PerformanceJobsProvider } from "../statistics/PerformanceJobs";
import type { ProviderReview } from "@/domain/provider/reputation";
import { t } from "@/infrastructure/i18n/translations";
vi.mock("@/components/work-orders/WorkOrderDetailModal", () => ({
  WorkOrderDetailModal: ({ workOrderId, conversationId, counterpartName }: { workOrderId: number; conversationId?: number; counterpartName?: string }) => (
    <div role="dialog">Trabajo {workOrderId}{conversationId ? ` conversación ${conversationId} con ${counterpartName}` : ""}</div>
  ),
}));

describe("ReputationReviewsList", () => {
  it("renders review with rating and description when provided", () => {
    const reviews: ProviderReview[] = [
      { workOrderId: 101, rating: 5, description: "Excelente atención y rapidez." },
    ];

    render(<ReputationReviewsList reviews={reviews} />);

    expect(screen.getByRole("heading", { name: "Reseñas" })).toBeInTheDocument();
    const card = screen.getByTestId("review-card");
    expect(card).toBeInTheDocument();
    expect(card).toHaveTextContent("Trabajo #101");
    expect(card).toHaveTextContent("5");
    expect(screen.getByTestId("review-description")).toHaveTextContent("Excelente atención y rapidez.");
  });

  it("renders review without description and does not invent comments when description is empty", () => {
    const reviews: ProviderReview[] = [
      { workOrderId: 102, rating: 4, description: "" },
    ];

    render(<ReputationReviewsList reviews={reviews} />);

    const card = screen.getByTestId("review-card");
    expect(card).toBeInTheDocument();
    expect(card).toHaveTextContent("Trabajo #102");
    expect(card).toHaveTextContent("4");
    expect(screen.queryByTestId("review-description")).not.toBeInTheDocument();
    expect(card).toHaveTextContent("El cliente no dejó comentario.");
  });

  it("shows the client and the job date when the job is known", () => {
    const reviews: ProviderReview[] = [{ workOrderId: 101, rating: 5, description: "Muy bien" }];

    render(
      <PerformanceJobsProvider jobs={{
        101: { client: "Lucía Fernández", clientId: 3, clientFirstName: "Lucía", conversationId: 30, description: "Recarga de gas", scheduledOn: "2026-11-14T13:00:00Z" },
        102: { client: "Lucía Fernández", clientId: 3, clientFirstName: "Lucía", conversationId: 30, description: "Service", scheduledOn: "2026-12-01T13:00:00Z" },
      }}>
        <ReputationReviewsList reviews={reviews} totalReviews={14} />
      </PerformanceJobsProvider>
    );

    const card = screen.getByTestId("review-card");
    expect(card).toHaveTextContent("Lucía Fernández");
    expect(card).toHaveTextContent("Trabajo del sábado 14 de noviembre");
    expect(card).toHaveTextContent("Recarga de gas");
    expect(card).toHaveTextContent("Te contrató 2 veces");
    expect(screen.getByTestId("reputation-reviews-shown")).toHaveTextContent("Mostrando 1 de 14 reseñas");
  });

  it("opens the job detail from a review", async () => {
    render(<ReputationReviewsList reviews={[{ workOrderId: 101, rating: 2, description: "Regular" }]} />);

    await userEvent.click(screen.getByRole("button", { name: "Ver trabajo" }));

    expect(screen.getByRole("dialog")).toHaveTextContent("Trabajo 101");
  });

  it("opens the job detail with its conversation and client", async () => {
    render(
      <PerformanceJobsProvider jobs={{ 101: { client: "Lucía Fernández", clientId: 3, clientFirstName: "Lucía", conversationId: 30, description: "Service", scheduledOn: "2026-11-14T13:00:00Z" } }}>
        <ReputationReviewsList reviews={[{ workOrderId: 101, rating: 1, description: "Mal" }]} />
      </PerformanceJobsProvider>
    );

    expect(screen.queryByRole("button", { name: "Pedí que revisemos esta reseña" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Ver trabajo" }));

    expect(screen.getByRole("dialog")).toHaveTextContent("Trabajo 101 conversación 30 con Lucía");
  });

  it("renders next page button when hasNextPage is true", () => {
    const reviews: ProviderReview[] = [
      { workOrderId: 101, rating: 5, description: "Ok" },
    ];

    render(
      <ReputationReviewsList
        reviews={reviews}
        hasNextPage={true}
        onNextPage={() => {}}
      />
    );

    expect(screen.getByRole("button", { name: "Ver más reseñas" })).toBeInTheDocument();
  });

  it("does not render next page button when hasNextPage is false", () => {
    const reviews: ProviderReview[] = [
      { workOrderId: 101, rating: 5, description: "Ok" },
    ];

    render(
      <ReputationReviewsList
        reviews={reviews}
        hasNextPage={false}
      />
    );

    expect(screen.queryByRole("button", { name: "Ver más reseñas" })).not.toBeInTheDocument();
  });

  it("renders empty state message when reviews list is empty", () => {
    render(<ReputationReviewsList reviews={[]} />);
    expect(screen.getByText(t.providerReputation.noReviews)).toBeInTheDocument();
    expect(screen.getByText(t.providerReputation.noReviewsHelp)).toBeInTheDocument();
    expect(screen.queryByTestId("reputation-reviews-shown")).toBeNull();
  });
});
