ALTER TABLE products ADD COLUMN cost_price integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN products.cost_price IS 'Base cost price for profit margin calculation (same for both sizes)';
