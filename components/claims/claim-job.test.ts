import { describe, expect, it } from "vitest";
import type { ClaimReferenceOption } from "@/domain/claim/types";
import { claimablePickerOptions, claimJobOptionLabel, describeClaimJob } from "./claim-job";

const request: ClaimReferenceOption = {
  value: "job_request:47",
  reference: { kind: "job_request", id: 47 },
  context: { title: "Reparación de cañería", person: "Ana Pérez", personRole: "requester" },
};
const acceptedProposal: ClaimReferenceOption = {
  value: "service_proposal:12",
  reference: { kind: "service_proposal", id: 12 },
  context: { title: "Cambio de grifería", person: "María Gómez", scheduledOn: "2026-12-02T15:00:00Z", status: "accepted" },
};
const pendingProposal: ClaimReferenceOption = {
  value: "service_proposal:13",
  reference: { kind: "service_proposal", id: 13 },
  context: { title: "Pintura", person: "María Gómez", scheduledOn: "2026-12-10T15:00:00Z", status: "pending" },
};
const order: ClaimReferenceOption = {
  value: "work_order:88",
  reference: { kind: "work_order", id: 88 },
  context: { title: "Cambio de grifería", person: "María Gómez", scheduledOn: "2026-12-02T15:00:00Z", status: "paid", proposalId: 12 },
};

describe("describeClaimJob", () => {
  it("names the job by the other person and its day", () => {
    expect(describeClaimJob([order], order.reference)).toEqual({
      title: "Trabajo con María Gómez",
      detail: "miércoles 2 de diciembre",
    });
  });

  it("falls back to the operation kind and number when the job is not among mine", () => {
    expect(describeClaimJob([], { kind: "job_request", id: 47 })).toEqual({ title: "Solicitud #47" });
  });
});

describe("claimJobOptionLabel", () => {
  it("shows the person and the day, or the request title when nothing is scheduled", () => {
    expect(claimJobOptionLabel(order)).toBe("María Gómez · miércoles 2 de diciembre");
    expect(claimJobOptionLabel(request)).toBe("Ana Pérez · Reparación de cañería");
  });
});

describe("claimablePickerOptions", () => {
  it("lists jobs first and hides proposals that already became a job", () => {
    expect(claimablePickerOptions([request, acceptedProposal, pendingProposal, order]).map((option) => option.value))
      .toEqual(["work_order:88", "service_proposal:13", "job_request:47"]);
  });

  it("keeps the selected proposal even when it already became a job", () => {
    expect(claimablePickerOptions([acceptedProposal, order], "service_proposal:12").map((option) => option.value))
      .toEqual(["work_order:88", "service_proposal:12"]);
  });
});
