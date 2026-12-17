import { describe, expect, it } from "vitest";
import { cartWeightKg, deliveryChargePaise, DEFAULT_VARIANT_WEIGHT_GRAMS, MIN_CHARGE_WEIGHT_KG } from "@/lib/shipping";

describe("cartWeightKg", () => {
  it("uses the default weight for variants without one", () => {
    expect(cartWeightKg([{ weightGrams: null, quantity: 2 }])).toBe((DEFAULT_VARIANT_WEIGHT_GRAMS * 2) / 1000);
  });

  it("adds up weights across lines and quantities", () => {
    expect(cartWeightKg([{ weightGrams: 250, quantity: 2 }, { weightGrams: 1000, quantity: 1 }])).toBe(1.5);
  });

  it("rounds up to 0.1 kg so a few grams never undercharge", () => {
    expect(cartWeightKg([{ weightGrams: 1010, quantity: 1 }])).toBe(1.1);
  });

  it("never quotes below the courier minimum", () => {
    expect(cartWeightKg([{ weightGrams: 50, quantity: 1 }])).toBe(MIN_CHARGE_WEIGHT_KG);
  });
});

describe("deliveryChargePaise", () => {
  const base = { flatPaise: 6000, freeAbovePaise: null as number | null };

  it("uses the live courier rate in paise when one is available", () => {
    expect(deliveryChargePaise({ ...base, netPaise: 50000, liveRateRupees: 54.5 })).toBe(5450);
  });

  it("falls back to the flat rate when there is no live rate", () => {
    expect(deliveryChargePaise({ ...base, netPaise: 50000 })).toBe(6000);
  });

  it("charges nothing at or above the free-shipping threshold", () => {
    const cfg = { ...base, freeAbovePaise: 75000, liveRateRupees: 54.5 };
    expect(deliveryChargePaise({ ...cfg, netPaise: 75000 })).toBe(0);
    expect(deliveryChargePaise({ ...cfg, netPaise: 74999 })).toBe(5450);
  });
});
