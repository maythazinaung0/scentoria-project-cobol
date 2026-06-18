-- Add foreign key from wallet_topup_requests.user_id to customer_profiles.id
-- This allows PostgREST to auto-detect the join for the embedded select
ALTER TABLE wallet_topup_requests
  ADD CONSTRAINT wallet_topup_requests_user_id_profile_fkey
  FOREIGN KEY (user_id) REFERENCES customer_profiles(id) ON DELETE CASCADE;
