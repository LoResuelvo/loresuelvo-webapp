import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { StatisticsDateField } from "./StatisticsDateField";

function Harness({ initial, onValue }: { initial: string; onValue: (value: string) => void }) {
  const [value, setValue] = useState(initial);
  return <StatisticsDateField label="Desde" value={value} helpId="help" onChange={next => { setValue(next); onValue(next); }} />;
}

describe("StatisticsDateField", () => {
  it("shows the day as dd/mm/aaaa and reports aaaa-mm-dd", () => {
    const onValue = vi.fn();
    render(<Harness initial="2026-08-01" onValue={onValue} />);
    const input = screen.getByLabelText("Desde");
    expect(input).toHaveValue("01/08/2026");
    fireEvent.change(input, { target: { value: "04/08/2026" } });
    expect(onValue).toHaveBeenLastCalledWith("2026-08-04");
    expect(input).toHaveValue("04/08/2026");
  });

  it("normalizes a pasted ISO day on blur and passes invalid text through for validation", () => {
    const onValue = vi.fn();
    render(<Harness initial="2026-08-01" onValue={onValue} />);
    const input = screen.getByLabelText("Desde");
    fireEvent.change(input, { target: { value: "2026-08-12" } });
    fireEvent.blur(input);
    expect(onValue).toHaveBeenLastCalledWith("2026-08-12");
    expect(input).toHaveValue("12/08/2026");
    fireEvent.change(input, { target: { value: "31/02/2026" } });
    expect(onValue).toHaveBeenLastCalledWith("31/02/2026");
    expect(input).toHaveValue("31/02/2026");
  });

  it("offers a calendar button", () => {
    render(<Harness initial="2026-08-01" onValue={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Abrir calendario" })).toBeInTheDocument();
  });
});
