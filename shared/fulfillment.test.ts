import { describe, expect, it } from "vitest";
import {
  chargedShippingCost,
  parseFulfillmentMethod,
  readFulfillmentMethod,
} from "./fulfillment";

describe("parseFulfillmentMethod", () => {
  it("defaults missing values to delivery", () => {
    expect(parseFulfillmentMethod(undefined)).toBe("delivery");
    expect(parseFulfillmentMethod("")).toBe("delivery");
  });

  it("accepts pickup and delivery", () => {
    expect(parseFulfillmentMethod("pickup")).toBe("pickup");
    expect(parseFulfillmentMethod("delivery")).toBe("delivery");
  });

  it("rejects unknown methods", () => {
    expect(() => parseFulfillmentMethod("express")).toThrow("invalid_fulfillment");
  });
});

describe("readFulfillmentMethod", () => {
  it("treats unknown stored values as delivery", () => {
    expect(readFulfillmentMethod("pickup")).toBe("pickup");
    expect(readFulfillmentMethod(null)).toBe("delivery");
  });
});

describe("chargedShippingCost", () => {
  it("charges the delivery fee only for delivery orders with items", () => {
    expect(chargedShippingCost("delivery", 250, true)).toBe(250);
    expect(chargedShippingCost("pickup", 250, true)).toBe(0);
    expect(chargedShippingCost("delivery", 250, false)).toBe(0);
    expect(chargedShippingCost("delivery", 0, true)).toBe(0);
  });
});
