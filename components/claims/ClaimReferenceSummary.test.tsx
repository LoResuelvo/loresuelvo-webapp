import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ClaimReferenceSummary } from "./ClaimReferenceSummary";
import type { ClaimReferenceOption } from "@/domain/claim/types";

const option: ClaimReferenceOption = {
  value: "work_order:88",
  reference: { kind: "work_order", id: 88 },
  context: {
    title: "Cambio de grifería",
    person: "María Gómez",
    personRole: "counterpart",
    scheduledOn: "2026-12-02T15:00:00Z",
    status: "scheduled",
  },
};

describe("ClaimReferenceSummary", () => {
  it("shows the job by person, day and what was done, without internal numbers", () => {
    render(<ClaimReferenceSummary option={option} />);

    expect(screen.getByText("Trabajo con María Gómez")).toBeInTheDocument();
    expect(screen.getByText("miércoles 2 de diciembre")).toBeInTheDocument();
    expect(screen.getByText("Cambio de grifería")).toBeInTheDocument();
    expect(screen.queryByText(/#88/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("lets the person pick another job", async () => {
    const onChangeReference = vi.fn();
    render(<ClaimReferenceSummary option={option} canChangeReference onChangeReference={onChangeReference} />);

    await userEvent.click(screen.getByRole("button", { name: "Cambiar" }));

    expect(onChangeReference).toHaveBeenCalledTimes(1);
  });
});
