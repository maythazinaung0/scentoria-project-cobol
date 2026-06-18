-- Add payment_method column to wallet_topup_requests
ALTER TABLE wallet_topup_requests ADD COLUMN IF NOT EXISTS payment_method text NOT NULL DEFAULT 'other' CHECK (payment_method IN ('kpay', 'wave', 'other'));
