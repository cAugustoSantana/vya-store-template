-- Snapshot the flat shipping fee charged on each order.
-- Run on existing branches after schema.sql has been applied.

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS shipping_cost NUMERIC(12, 2) NOT NULL DEFAULT 0;

ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_shipping_cost_nonnegative;

ALTER TABLE orders
  ADD CONSTRAINT orders_shipping_cost_nonnegative CHECK (shipping_cost >= 0);

COMMENT ON COLUMN orders.shipping_cost IS 'Flat shipping fee charged on this order, snapshotted at checkout';
COMMENT ON COLUMN orders.total IS 'Merchandise subtotal plus shipping_cost';
