import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ClaimActionResult } from "@/app/claims/actions";
import type { ClaimListCriteria, ClaimPage, ClaimReferenceOption, ClaimSummary } from "@/domain/claim/types";
import { ParticipantClaimsList } from "./ParticipantClaimsList";

const claim: ClaimSummary = {
  id: 321,
  operationId: "jr-47",
  reference: { kind: "job_request", id: 47 },
  status: "in_review",
  reason: "damage",
  createdOn: "2026-10-19T12:00:00Z",
  reviewStartedOn: "2026-10-20T12:00:00Z",
  closedOn: null,
};

const references: ClaimReferenceOption[] = [{
  value: "job_request:47",
  reference: { kind: "job_request", id: 47 },
  context: { title: "Reparación de cañería", person: "Ana Pérez", personRole: "requester" },
}];

function createListAction(
  implementation: (criteria: ClaimListCriteria) => Promise<ClaimActionResult<ClaimPage>>,
) {
  return vi.fn(implementation);
}

function listResult(
  items: ClaimSummary[] = [claim],
  overrides: Partial<ClaimPage> = {},
): ClaimActionResult<ClaimPage> {
  return {
    ok: true,
    data: { items, page: 1, limit: 20, total: items.length, ...overrides },
  };
}

describe("ParticipantClaimsList", () => {
  it("shows loading before the list request completes", async () => {
    let resolveRequest!: (result: ClaimActionResult<ClaimPage>) => void;
    const request = new Promise<ClaimActionResult<ClaimPage>>((resolve) => {
      resolveRequest = resolve;
    });
    const onListClaims = vi.fn(() => request);

    render(<ParticipantClaimsList onListClaims={onListClaims} />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando tus reclamos");
    await act(async () => resolveRequest(listResult()));
    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();
  });

  it("shows the preloaded first page without asking for it again", async () => {
    const onListClaims = createListAction(async () => listResult([]));

    render(<ParticipantClaimsList onListClaims={onListClaims} initialClaims={Promise.resolve(listResult())} />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando tus reclamos");
    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();
    expect(onListClaims).not.toHaveBeenCalled();
  });

  it("asks for fresh claims after a retry instead of reusing the preloaded page", async () => {
    const onListClaims = createListAction(async () => listResult());

    render(<ParticipantClaimsList
      onListClaims={onListClaims}
      initialClaims={Promise.resolve({ ok: false, status: 503, error: "unavailable" })}
    />);

    fireEvent.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();
    expect(onListClaims).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when the selected page has no claims", async () => {
    const onListClaims = createListAction(async () => listResult([], { total: 0 }));

    render(<ParticipantClaimsList onListClaims={onListClaims} />);

    expect(await screen.findByText("Todavía no presentaste reclamos.")).toBeInTheDocument();
    expect(screen.queryByTestId("claim-list-status")).not.toBeVisible();
    expect(screen.queryByRole("list", { name: "Historial de reclamos" })).not.toBeInTheDocument();
  });

  it("names each claim by the job and the person, with its reason, status and dates", async () => {
    const onListClaims = createListAction(async () => listResult([
      claim,
      { ...claim, id: 322, reference: { kind: "work_order", id: 9 }, status: "resolved", closedOn: "2026-10-22T12:00:00Z" },
    ]));

    render(<ParticipantClaimsList references={references} onListClaims={onListClaims} />);

    const row = await screen.findByTestId("claim-row-321");
    expect(row).toHaveTextContent("Trabajo con Ana Pérez");
    expect(row).toHaveTextContent("Daño · Reparación de cañería");
    expect(row).toHaveTextContent("En revisión");
    expect(row).toHaveTextContent("Presentado el 19 de octubre");
    expect(row).not.toHaveTextContent("Cerrado");
    expect(screen.getByTestId("claim-row-322")).toHaveTextContent("Orden de trabajo #9");
    expect(screen.getByTestId("claim-row-322")).toHaveTextContent("Presentado el 19 de octubre · Cerrado el 22 de octubre");
  });

  it("offers the status filter only when there are several claims", async () => {
    const onListClaims = createListAction(async () => listResult());

    render(<ParticipantClaimsList onListClaims={onListClaims} />);

    await screen.findByTestId("claim-row-321");
    expect(screen.getByTestId("claim-list-status")).not.toBeVisible();
  });

  it("opens the selected claim detail and provides the opener for focus return", async () => {
    const onOpenClaim = vi.fn();
    const onListClaims = createListAction(async () => listResult());

    render(<ParticipantClaimsList onListClaims={onListClaims} onOpenClaim={onOpenClaim} />);

    await screen.findByTestId("claim-row-321");
    fireEvent.click(screen.getByTestId("claim-row-321"));

    expect(onOpenClaim).toHaveBeenCalledWith(321, expect.objectContaining({ tagName: "BUTTON" }));
  });

  it("shows the access error for a disabled account and retries the list", async () => {
    let callCount = 0;
    const onListClaims = createListAction(async () => {
      callCount += 1;
      if (callCount === 1) return { ok: false, status: 403, error: "forbidden" };
      return listResult();
    });

    render(<ParticipantClaimsList onListClaims={onListClaims} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Tu cuenta no está habilitada para consultar reclamos.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();
    expect(onListClaims).toHaveBeenCalledTimes(2);
  });

  it("loads the next page and resets pagination when the status filter changes", async () => {
    const onListClaims = createListAction(async (criteria: ClaimListCriteria) =>
      listResult(
        [{ ...claim, id: criteria.page ?? 1, status: criteria.status ?? "open" }],
        { page: criteria.page ?? 1, total: 40 },
      ),
    );

    render(<ParticipantClaimsList onListClaims={onListClaims} />);
    expect(await screen.findByTestId("claim-row-1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
    expect(await screen.findByTestId("claim-row-2")).toBeInTheDocument();
    expect(onListClaims).toHaveBeenLastCalledWith({ page: 2, limit: 20 });

    fireEvent.change(screen.getByLabelText("Filtrar por estado"), { target: { value: "resolved" } });
    expect(await screen.findByTestId("claim-row-1")).toBeInTheDocument();
    expect(onListClaims).toHaveBeenLastCalledWith({ status: "resolved", page: 1, limit: 20 });
  });

  it("keeps a way back when a previously available page becomes empty", async () => {
    const onListClaims = createListAction(async (criteria: ClaimListCriteria) => {
      if (criteria.page === 2) return listResult([], { page: 2, total: 0 });
      return listResult([claim], { page: 1, total: 21 });
    });

    render(<ParticipantClaimsList onListClaims={onListClaims} />);
    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
    expect(await screen.findByText("No tenés reclamos para los filtros elegidos.")).toBeInTheDocument();
    expect(screen.getByText("Página 2 sin resultados. Última disponible: 1.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Página anterior" }));

    expect(await screen.findByTestId("claim-row-321")).toBeInTheDocument();
    expect(onListClaims).toHaveBeenLastCalledWith({ page: 1, limit: 20 });
  });
});
