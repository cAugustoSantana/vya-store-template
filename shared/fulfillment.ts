export const FULFILLMENT_METHODS = ["delivery", "pickup"] as const;

export type FulfillmentMethod = (typeof FULFILLMENT_METHODS)[number];

export function isFulfillmentMethod(value: unknown): value is FulfillmentMethod {
  return value === "delivery" || value === "pickup";
}

/** Missing values default to delivery so older checkout clients keep working. */
export function parseFulfillmentMethod(value: unknown): FulfillmentMethod {
  if (value === undefined || value === null || value === "") return "delivery";
  if (isFulfillmentMethod(value)) return value;
  throw new Error("invalid_fulfillment");
}

export function readFulfillmentMethod(value: unknown): FulfillmentMethod {
  return value === "pickup" ? "pickup" : "delivery";
}

export function chargedShippingCost(
  method: FulfillmentMethod,
  deliveryFee: number | undefined,
  hasItems: boolean,
): number {
  if (!hasItems || method === "pickup") return 0;
  return typeof deliveryFee === "number" && Number.isFinite(deliveryFee) && deliveryFee > 0
    ? deliveryFee
    : 0;
}
