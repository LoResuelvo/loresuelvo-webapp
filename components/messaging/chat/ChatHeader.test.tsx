import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChatHeader from "./ChatHeader";

describe("ChatHeader", () => {
  it("displays the contact's profile photo when profilePhotoUrl is present", () => {
    render(
      <ChatHeader
        contact={{
          name: "Juan",
          surname: "Perez",
          photoUrl: "https://example.com/photo.jpg",
        }}
        conversationState={{
          pending: false,
        }}
      />
    );

    const image = screen.getByTestId("chat-header-profile-photo");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "https://example.com/photo.jpg");
  });

  it("displays the contact initials when profilePhotoUrl is missing", () => {
    render(
      <ChatHeader
        contact={{
          name: "Juan",
          surname: "Perez",
        }}
        conversationState={{
          pending: false,
        }}
      />
    );

    expect(screen.queryByTestId("chat-header-profile-photo")).not.toBeInTheDocument();
    expect(screen.getByText("JP")).toBeInTheDocument();
  });

  it("shows Ver Solicitud button when jobRequest is present", () => {
    render(
      <ChatHeader
        contact={{
          name: "Juan",
          surname: "Perez",
        }}
        conversationState={{
          pending: false,
        }}
        jobRequest={{
          title: "Reparación",
          description: "Necesito reparar algo",
          providerName: "Juan",
          providerSurname: "Perez",
        }}
      />
    );

    expect(screen.getByRole("button", { name: "Ver solicitud de trabajo" })).toBeInTheDocument();
  });

  it("opens JobRequestPanel with provider photo when clicking Ver Solicitud", () => {
    render(
      <ChatHeader
        contact={{
          name: "Juan",
          surname: "Perez",
          photoUrl: "https://example.com/provider-photo.jpg",
        }}
        conversationState={{
          pending: false,
        }}
        jobRequest={{
          title: "Reparación",
          description: "Necesito reparar algo",
          providerName: "Juan",
          providerSurname: "Perez",
        }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Ver solicitud de trabajo" }));

    const providerImage = screen.getByRole("img", { name: /foto de juan/i });
    expect(providerImage).toBeInTheDocument();
    expect(providerImage).toHaveAttribute("src", "https://example.com/provider-photo.jpg");
  });

  it("passes the saved address and request date to JobRequestPanel", () => {
    render(
      <ChatHeader
        contact={{ name: "Juan", surname: "Perez" }}
        jobRequest={{
          title: "Reparación",
          description: "Necesito reparar algo",
          serviceAddress: { street: "Rivadavia", streetNumber: "100", unit: "2" },
          createdOn: "2026-10-24T12:00:00Z",
        }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Ver solicitud de trabajo" }));

    expect(screen.getByTestId("job-request-address")).toHaveTextContent("Rivadavia 100, Depto. 2");
    expect(screen.getByTestId("job-request-created-date")).toHaveTextContent("24/10/2026");
  });

  const proposal = {
    id: 42,
    conversationId: 10,
    amountCents: 3000000,
    scheduledOn: "2026-09-01T15:00:00Z",
    description: "Reparación",
    estimatedDurationMinutes: 60,
    createdOn: "2026-08-18T14:00:00Z",
    counterpart: { id: 1, role: "provider" as const, name: "Juan", surname: "Perez" },
  };

  it.each([
    { status: "pending" as const, isProvider: true, line: /^Le enviaste una propuesta de \$\s30\.000$/, action: "Ver propuesta" },
    { status: "pending" as const, isProvider: false, line: /^Te enviaron una propuesta de \$\s30\.000$/, action: "Revisar propuesta" },
    { status: "accepted" as const, isProvider: true, line: "Trabajo acordado: Martes 1 de septiembre, 12:00 hs", action: "Ver trabajo" },
  ])("tells where the hiring stands and opens it ($status, provider=$isProvider)", ({ status, isProvider, line, action }) => {
    const onOpenProposal = vi.fn();
    render(
      <ChatHeader
        contact={{ name: "Juan", surname: "Perez" }}
        conversationState={{ pending: false, isProvider }}
        serviceProposal={{ ...proposal, status }}
        actions={{ onOpenProposal }}
      />,
    );

    expect(screen.getByText(line)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: action }));
    expect(onOpenProposal).toHaveBeenCalledTimes(1);
  });

  it("says when the last proposal was rejected", () => {
    render(
      <ChatHeader
        contact={{ name: "Juan", surname: "Perez" }}
        conversationState={{ pending: false, isProvider: true }}
        serviceProposal={{ ...proposal, status: "rejected" }}
        actions={{ onOpenProposal: vi.fn() }}
      />,
    );

    expect(screen.getByText("La propuesta fue rechazada")).toBeInTheDocument();
  });

  it("keeps asking to accept the request while the conversation is pending", () => {
    render(
      <ChatHeader
        contact={{ name: "Juan", surname: "Perez" }}
        conversationState={{ pending: true, isProvider: true }}
        serviceProposal={{ ...proposal, status: "pending" }}
      />,
    );

    expect(screen.queryByText(/^Le enviaste una propuesta/)).not.toBeInTheDocument();
  });

  it("links the contact name to their profile when a profile is available", () => {
    render(<ChatHeader contact={{ name: "Juan", surname: "Perez", profileHref: "/consumidor/prestadores/7?desde=chat" }} />);

    expect(screen.getByRole("link", { name: "Ver perfil de Juan Perez" })).toHaveAttribute(
      "href",
      "/consumidor/prestadores/7?desde=chat",
    );
  });

  it("shows the contact name as plain text when there is no profile to open", () => {
    render(<ChatHeader contact={{ name: "Juan", surname: "Perez" }} />);

    expect(screen.queryByRole("link", { name: /Ver perfil/ })).not.toBeInTheDocument();
    expect(screen.getByText("Juan Perez")).toBeInTheDocument();
  });
});
