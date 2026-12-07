import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ContactList from "./ContactList";

const contacts = [
  { id: "conv-1", providerId: "p1", providerName: "José", providerSurname: "Gómez", lastMessage: "Hola", lastMessageAt: "2026-12-01T10:00:00Z", pending: false },
  { id: "conv-2", providerId: "p2", providerName: "Ana", providerSurname: "Pérez", lastMessage: "Chau", lastMessageAt: "2026-12-01T11:00:00Z", pending: false },
];

function renderList() {
  render(<ContactList contacts={contacts} selectedProviderId={null} onContactClick={vi.fn()} />);
  return screen.getByRole("list", { name: "Lista de conversaciones" });
}

describe("ContactList search", () => {
  it("filters conversations by name ignoring accents and case", async () => {
    const list = renderList();

    await userEvent.type(screen.getByRole("searchbox", { name: "Buscar conversación por nombre" }), "jose gomez");

    expect(within(list).getByText(/José/)).toBeInTheDocument();
    expect(within(list).queryByText(/Ana/)).not.toBeInTheDocument();
  });

  it("explains when no conversation matches and restores the list when cleared", async () => {
    const list = renderList();

    await userEvent.type(screen.getByRole("searchbox", { name: "Buscar conversación por nombre" }), "Carlos");
    expect(within(list).getByRole("status")).toHaveTextContent('No hay conversaciones con "Carlos".');

    await userEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));
    expect(within(list).getByText(/José/)).toBeInTheDocument();
    expect(within(list).getByText(/Ana/)).toBeInTheDocument();
  });

  it("hides the search when there are no conversations", () => {
    render(<ContactList contacts={[]} selectedProviderId={null} onContactClick={vi.fn()} />);

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });
});
