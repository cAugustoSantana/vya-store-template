-- Record whether the customer chose delivery or pickup.
-- Run on existing branches after schema.sql has been applied.

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS fulfillment_method TEXT NOT NULL DEFAULT 'delivery';

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_fulfillment_method_check;

ALTER TABLE orders
  ADD CONSTRAINT orders_fulfillment_method_check
  CHECK (fulfillment_method IN ('delivery', 'pickup'));

COMMENT ON COLUMN orders.fulfillment_method IS 'delivery | pickup. Pickup is free and does not require a shipping address.';
COMMENT ON COLUMN orders.shipping_address IS 'Shipping street address (required for delivery; empty for pickup)';
COMMENT ON COLUMN orders.shipping_city IS 'Shipping city (required for delivery; empty for pickup)';
COMMENT ON COLUMN orders.shipping_postal_code IS 'Shipping postal code (required for delivery; empty for pickup)';
COMMENT ON COLUMN orders.shipping_cost IS 'Shipping fee charged on this order, snapshotted at checkout. Pickup is always 0.';
