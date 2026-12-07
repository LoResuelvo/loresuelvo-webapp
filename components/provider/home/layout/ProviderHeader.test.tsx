import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/infrastructure/i18n/translations";
import ProviderHeader from "./ProviderHeader";

vi.mock("next/navigation", () => ({
  usePathname: () => "/prestador/mensajes",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("ProviderHeader", () => {
  it("opens the provider navigation from the menu button and closes it after navigating", async () => {
    render(<ProviderHeader session={null} />);

    await userEvent.click(screen.getByRole("button", { name: t.header.navigationMenu }));
    const dialog = screen.getByRole("dialog", { name: t.header.navigationMenuTitle });
    expect(dialog).toHaveTextContent(t.sidebar.messages);

    await userEvent.click(screen.getByRole("link", { name: t.sidebar.jobs }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
