import { describe, expect, it } from "vitest";
import { formatAmountInput, parseAmountInput } from "./amount-input";

describe("formatAmountInput", () => {
  it("groups thousands and uses a comma for decimals", () => {
    expect(formatAmountInput("")).toBe("");
    expect(formatAmountInput("200")).toBe("200");
    expect(formatAmountInput("20000")).toBe("20.000");
    expect(formatAmountInput("1250000")).toBe("1.250.000");
    expect(formatAmountInput("15000.5")).toBe("15.000,5");
    expect(formatAmountInput("15000.")).toBe("15.000,");
  });
});

describe("parseAmountInput", () => {
  it("removes thousands separators without changing the value", () => {
    expect(parseAmountInput("20.000")).toBe("20000");
    expect(parseAmountInput("1.250.000")).toBe("1250000");
    expect(parseAmountInput("$ 20.000")).toBe("20000");
  });

  it("reads the comma as decimal separator and keeps two decimals", () => {
    expect(parseAmountInput("15.000,50")).toBe("15000.50");
    expect(parseAmountInput("15.000,")).toBe("15000.");
    expect(parseAmountInput("15.000,509")).toBe("15000.50");
  });

  it("accepts a decimal point followed by up to two digits", () => {
    expect(parseAmountInput("15000.50")).toBe("15000.50");
    expect(parseAmountInput("15000.5")).toBe("15000.5");
  });

  it("keeps a thousands group when a digit is deleted", () => {
    expect(parseAmountInput("1.00")).toBe("100");
  });

  it("round-trips while typing", () => {
    let raw = "";
    for (const key of "20000") raw = parseAmountInput(formatAmountInput(raw) + key);
    expect(raw).toBe("20000");
    expect(formatAmountInput(raw)).toBe("20.000");
  });
});
