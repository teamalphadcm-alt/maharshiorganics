import { describe, expect, it } from "vitest";
import { allocate } from "@/lib/server/coupons";
import { percentOf } from "@/lib/server/money";

describe("coupon discount allocation", () => {
  it("splits a discount in proportion to line value and sums exactly to the total", () => {
    const out = allocate(100, [
      { id: "a", weight: 1 },
      { id: "b", weight: 2 },
    ]);
    expect(out.get("a")).toBe(33); // floor(100 × 1/3)
    expect(out.get("b")).toBe(67); // remainder goes to the last line
    expect((out.get("a") ?? 0) + (out.get("b") ?? 0)).toBe(100);
  });

  it("never allocates more than the discount, even with many odd-sized lines", () => {
    const lines = Array.from({ length: 7 }, (_, i) => ({ id: `v${i}`, weight: 99 + i * 13 }));
    const out = allocate(12345, lines);
    const total = [...out.values()].reduce((s, v) => s + v, 0);
    expect(total).toBe(12345);
    for (const v of out.values()) expect(v).toBeGreaterThanOrEqual(0);
  });

  it("allocates nothing when the discount or the weights are zero", () => {
    expect(allocate(0, [{ id: "a", weight: 10 }]).size).toBe(0);
    expect(allocate(500, [{ id: "a", weight: 0 }]).size).toBe(0);
  });

  it("keeps a 10% offer on an odd amount from ever exceeding the subtotal", () => {
    const subtotal = 99_999;
    const discount = percentOf(subtotal, 1000);
    expect(discount).toBeLessThanOrEqual(subtotal);
    expect(discount).toBe(9999);
  });
});
