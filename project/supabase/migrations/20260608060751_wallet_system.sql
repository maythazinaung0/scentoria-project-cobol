-- Add wallet_balance to customer_profiles
ALTER TABLE customer_profiles ADD COLUMN IF NOT EXISTS wallet_balance integer NOT NULL DEFAULT 0;

-- Wallet top-up requests
CREATE TABLE IF NOT EXISTS wallet_topup_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount integer NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  note text,
  admin_note text,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_wallet_topup_user ON wallet_topup_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_topup_status ON wallet_topup_requests(status);

ALTER TABLE wallet_topup_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_topup" ON wallet_topup_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

CREATE POLICY "insert_own_topup" ON wallet_topup_requests FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_topup_admin" ON wallet_topup_requests FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Admin can also SELECT customer wallet balance
DROP POLICY IF EXISTS "select_own_profile" ON customer_profiles;
CREATE POLICY "select_own_profile" ON customer_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Allow admin to update wallet_balance (for approval)
DROP POLICY IF EXISTS "update_own_profile" ON customer_profiles;
CREATE POLICY "update_own_profile" ON customer_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()))
  WITH CHECK (auth.uid() = id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));
