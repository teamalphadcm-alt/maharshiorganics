import { describe, expect, it } from "vitest";
import { ORDER_TRANSITIONS } from "@/lib/server/orders";

describe("order status map", () => {
  it("cannot leave a terminal state", () => {
    expect(ORDER_TRANSITIONS.CANCELLED).toEqual([]);
    expect(ORDER_TRANSITIONS.REFUNDED).toEqual([]);
    expect(ORDER_TRANSITIONS.RETURNED).toEqual([]);
  });

  it("only allows dispatch after confirmation, in order", () => {
    expect(ORDER_TRANSITIONS.PENDING).not.toContain("SHIPPED");
    expect(ORDER_TRANSITIONS.CONFIRMED).toContain("PROCESSING");
    expect(ORDER_TRANSITIONS.PROCESSING).toContain("PACKED");
    expect(ORDER_TRANSITIONS.PACKED).toContain("SHIPPED");
  });

  it("does not allow a shipped order to be cancelled through the status map", () => {
    // Cancellation of shipped orders goes through the return flow instead.
    expect(ORDER_TRANSITIONS.SHIPPED).not.toContain("CANCELLED");
    expect(ORDER_TRANSITIONS.OUT_FOR_DELIVERY).not.toContain("CANCELLED");
  });

  it("only reaches a return from a delivered order", () => {
    const toReturn = Object.entries(ORDER_TRANSITIONS).filter(([, to]) => to.includes("RETURN_REQUESTED")).map(([from]) => from);
    expect(toReturn).toEqual(["DELIVERED"]);
  });
});
