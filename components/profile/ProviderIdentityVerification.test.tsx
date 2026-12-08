import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "@/infrastructure/i18n/translations";
import { startIdentityVerificationAction } from "@/app/onboarding/identity-actions";
import ProviderIdentityVerification from "./ProviderIdentityVerification";

const push = vi.fn();
const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("@/app/onboarding/identity-actions", () => ({ startIdentityVerificationAction: vi.fn() }));

describe("ProviderIdentityVerification", () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    vi.mocked(startIdentityVerificationAction).mockReset();
  });

  it("lets an unverified provider start the verification from the profile", async () => {
    vi.mocked(startIdentityVerificationAction).mockResolvedValue({
      success: true, data: { kind: "started", verificationUrl: "https://verify.didit.me/session/abc" },
    });
    render(<ProviderIdentityVerification status="unverified" />);

    expect(screen.getByText(t.profile.identityNotVerified)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: t.profile.identityVerification.verify }));

    expect(push).toHaveBeenCalledWith("https://verify.didit.me/session/abc");
  });

  it.each(["declined", "abandoned", "expired"] as const)("offers to verify again after a %s verification", (status) => {
    render(<ProviderIdentityVerification status={status} />);

    expect(screen.getByRole("button", { name: t.profile.identityVerification.verifyAgain })).toBeEnabled();
  });

  it("only informs while the verification is in review", () => {
    render(<ProviderIdentityVerification status="in_review" />);

    expect(screen.getByText(t.profile.identityVerification.pending)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a safe error when the verification cannot start", async () => {
    vi.mocked(startIdentityVerificationAction).mockResolvedValue({
      success: false, code: "temporary", error: t.onboarding.identityVerification.errorTemporary,
    });
    render(<ProviderIdentityVerification status="not_started" />);

    await userEvent.click(screen.getByRole("button", { name: t.profile.identityVerification.verify }));

    expect(await screen.findByRole("alert")).toHaveTextContent(t.onboarding.identityVerification.errorTemporary);
    expect(push).not.toHaveBeenCalled();
  });

  it("refreshes the profile when the identity was already approved", async () => {
    vi.mocked(startIdentityVerificationAction).mockResolvedValue({ success: true, data: { kind: "already_verified" } });
    render(<ProviderIdentityVerification status="not_started" />);

    await userEvent.click(screen.getByRole("button", { name: t.profile.identityVerification.verify }));

    expect(refresh).toHaveBeenCalled();
  });
});
