import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CategoryGrid from "./CategoryGrid";

const categories = [
  { id: 1, name: "Plomería", icon: "droplet", description: "Pérdidas, canillas, destapaciones, termotanques" },
  { id: 2, name: "Gas", icon: "flame", description: "" },
  { id: 3, name: "Cerrajería", icon: "unknown-icon", description: "" },
];

describe("CategoryGrid", () => {
  it("shows the description chosen for each category and how many professionals are available", () => {
    render(<CategoryGrid categories={categories} availableProviders={{ 1: 8, 2: 0 }} />);
    const [plumbing, gas, locksmith] = screen.getAllByTestId("category-card");

    expect(plumbing).toHaveTextContent("Pérdidas, canillas, destapaciones, termotanques");
    expect(plumbing).toHaveTextContent("8 profesionales disponibles");
    expect(gas).toHaveTextContent("Sin profesionales por ahora");
    expect(within(locksmith).getByText("Cerrajería")).toBeInTheDocument();
    expect(locksmith).not.toHaveTextContent("disponible");
  });

  it("keeps a category without professionals reachable", () => {
    render(<CategoryGrid categories={categories} availableProviders={{ 2: 0 }} />);

    expect(screen.getAllByTestId("category-card")[1]).toHaveAttribute("href", "/consumidor/buscar?category_id=2");
  });
});
