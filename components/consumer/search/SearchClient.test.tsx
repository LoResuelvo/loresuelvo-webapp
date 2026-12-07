import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SearchClient from "@/components/consumer/search/SearchClient";
import { Category } from "@/domain/shared/types";
import { Provider } from "@/domain/provider/types";

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
  })),
  usePathname: vi.fn(() => "/consumidor/buscar"),
}));

const mockUser = {
  id: "1",
  email: "andres@pro.com",
  firstName: "Andres",
  lastName: "Colina",
};

const mockSession = {
  user: mockUser,
};

const mockCategories: Category[] = [
  { id: 1, name: "Plomería", icon: "droplet", description: "Pérdidas, canillas, destapaciones" },
  { id: 2, name: "Electricidad", icon: "zap", description: "" }
];

const mockProviders: Provider[] = [
  { 
    id: 1, 
    name: "Carlos", 
    surname: "Mendoza", 
    identityVerified: false,
    categoryName: "Plomería",
    description: "Especialista en fugas y tuberías de alta presión."
  },
  {
    id: 2,
    name: "Elena",
    surname: "Rodríguez",
    identityVerified: false,
    categoryName: "Plomería",
  }
];

describe('SearchClient', () => {
    it("renders the sidebar and dynamic category title", () => {
        render(
            <SearchClient 
                session={mockSession} 
                providers={mockProviders} 
                selectedCategory={mockCategories[0]} 
            />
        );
        expect(screen.getAllByText("LoResuelvo").length).toBeGreaterThan(0);
        expect(screen.getByRole("heading", { name: "Profesionales de plomería" })).toBeInTheDocument();
        expect(screen.getByText("Pérdidas, canillas, destapaciones")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Categorías" })).toHaveAttribute("href", "/consumidor/home");
        expect(screen.queryByText(/CATEGORÍA:/i)).not.toBeInTheDocument();
    });

    it("renders the providers list successfully", () => {
        render(
            <SearchClient 
                session={mockSession} 
                providers={mockProviders} 
                selectedCategory={mockCategories[0]} 
            />
        );
        expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument();
        expect(screen.getByText("Elena Rodríguez")).toBeInTheDocument();
        expect(screen.getByText("Especialista en fugas y tuberías de alta presión.")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Ver perfil Carlos Mendoza" })).toHaveAttribute(
            "href",
            "/consumidor/prestadores/1?category_id=1",
        );
    });

    it("renders the no-results state when the selected category has no providers", () => {
        render(
            <SearchClient 
                session={mockSession} 
                providers={[]} 
                selectedCategory={mockCategories[0]} 
            />
        );
        expect(screen.getByRole("heading", { name: "No encontramos profesionales para este rubro" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Cambiar rubro" })).toHaveAttribute("href", "/consumidor/home");
        expect(screen.getByRole("link", { name: "Probar diagnóstico" })).toHaveAttribute("href", "/consumidor/diagnostico");
    });

    it("shows a distinct empty state when no category has been selected", () => {
        render(
            <SearchClient
                session={mockSession}
                providers={[]}
                selectedCategory={null}
            />
        );

        expect(screen.getByRole("heading", { name: "Elegí un rubro para empezar" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Prestadores" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Cambiar rubro" })).toHaveAttribute("href", "/consumidor/home");
        expect(screen.getByRole("link", { name: "Probar diagnóstico" })).toHaveAttribute("href", "/consumidor/diagnostico");
    });

    it("opens the contact modal when the contact button is clicked", () => {
        render(
            <SearchClient 
                session={mockSession} 
                providers={mockProviders} 
                selectedCategory={mockCategories[0]} 
            />
        );
        
        const contactButtons = screen.getAllByRole("button", { name: /contactar/i });
        expect(contactButtons.length).toBe(2);
        
        fireEvent.click(contactButtons[0]);
        
        expect(screen.getByRole("heading", { name: "Pedile un presupuesto a Carlos" })).toBeInTheDocument();
        expect(screen.getAllByText("Carlos Mendoza").length).toBe(2);
    });
});
