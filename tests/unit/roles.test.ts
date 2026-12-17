import { describe, expect, it } from "vitest";
import { hasRole } from "@/lib/server/auth";

describe("role hierarchy", () => {
  it("lets higher roles pass lower checks and never the reverse", () => {
    expect(hasRole("SUPER_ADMIN", "ADMIN")).toBe(true);
    expect(hasRole("ADMIN", "STAFF")).toBe(true);
    expect(hasRole("STAFF", "ADMIN")).toBe(false);
    expect(hasRole("CUSTOMER", "STAFF")).toBe(false);
    expect(hasRole("CUSTOMER", "CUSTOMER")).toBe(true);
  });
});
