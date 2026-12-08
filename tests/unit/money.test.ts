import { describe, expect, it } from "vitest";
import { formatPaise, percentOf, taxIncluded, rupeesToPaise } from "@/lib/server/money";

describe("money", () => {
  it("rounds percentage discounts down so the customer never gets more than the rate", () => {
    expect(percentOf(999, 1000)).toBe(99); // 10% of 999 = 99.9 → 99
    expect(percentOf(65000, 1000)).toBe(6500);
    expect(percentOf(0, 1000)).toBe(0);
  });

  it("extracts GST from a GST-inclusive price using amount × rate / (100 + rate)", () => {
    // ₹650 inclusive of 5% GST → tax ₹30.95 (3095 paise)
    expect(taxIncluded(65000, 500)).toBe(3095);
    expect(taxIncluded(0, 500)).toBe(0);
  });

  it("converts rupees to whole paise without floating-point drift", () => {
    expect(rupeesToPaise(650)).toBe(65000);
    expect(rupeesToPaise(0.1 + 0.2)).toBe(30);
  });

  it("formats paise as Indian-locale rupees", () => {
    expect(formatPaise(65000)).toMatch(/650/);
    expect(formatPaise(65000)).toMatch(/₹/);
  });
});
