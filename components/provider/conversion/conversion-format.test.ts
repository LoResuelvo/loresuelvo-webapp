import { describe, expect, it } from "vitest";
import { contractedHeadline, formatConversionPercentage, formatConversionRatio, sentAgo } from "./conversion-format";
import { t } from "@/infrastructure/i18n/translations";

describe("conversion-format", () => {
  describe("formatConversionPercentage", () => {
    it("rounds percentages to whole numbers for the summary", () => {
      expect(formatConversionPercentage(60)).toBe("60 %");
      expect(formatConversionPercentage(66.67)).toBe("67 %");
      expect(formatConversionPercentage(57.14)).toBe("57 %");
      expect(formatConversionPercentage(0)).toBe("0 %");
    });

    it("formats null as unavailable", () => {
      expect(formatConversionPercentage(null)).toBe(t.providerConversion.unavailable);
    });
  });

  describe("formatConversionRatio", () => {
    it("formats ratio with numerator, denominator, stage noun and formatted percentage", () => {
      expect(
        formatConversionRatio({ numerator: 6, denominator: 10, percentage: 60 }, "emitidas")
      ).toBe("6 de 10 emitidas (60 %)");
      expect(
        formatConversionRatio({ numerator: 4, denominator: 6, percentage: 66.67 }, "contratadas")
      ).toBe("4 de 6 contratadas (67 %)");
    });

    it("formats ratio with null percentage as unavailable", () => {
      expect(
        formatConversionRatio({ numerator: 0, denominator: 0, percentage: null }, "emitidas")
      ).toBe("0 de 0 emitidas (No disponible)");
    });

    it("distinguishes zero percentage from unavailable", () => {
      expect(
        formatConversionRatio({ numerator: 0, denominator: 10, percentage: 0 }, "emitidas")
      ).toBe("0 de 10 emitidas (0 %)");
      expect(
        formatConversionRatio({ numerator: 0, denominator: 5, percentage: 0 }, "recibidas")
      ).toBe("0 de 5 recibidas (0 %)");
    });
  });

  describe("contractedHeadline", () => {
    it("rounds the contracted share to proposals out of ten", () => {
      expect(contractedHeadline(83.3)).toBe("De cada 10 presupuestos que enviás, te contratan 8.");
      expect(contractedHeadline(0)).toBe("De cada 10 presupuestos que enviás, te contratan 0.");
    });

    it("does not round a small share down to zero", () => {
      expect(contractedHeadline(4)).toBe(t.providerConversion.contractedLessThanOnePerTen);
    });

    it("has no headline without a rate", () => {
      expect(contractedHeadline(null)).toBeNull();
    });
  });

  describe("sentAgo", () => {
    it("describes how long ago a proposal was sent", () => {
      expect(sentAgo(0)).toBe("enviado hoy");
      expect(sentAgo(1)).toBe("enviado ayer");
      expect(sentAgo(9)).toBe("enviado hace 9 días");
    });
  });
});
