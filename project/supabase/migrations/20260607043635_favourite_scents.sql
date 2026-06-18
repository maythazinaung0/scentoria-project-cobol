CREATE TABLE IF NOT EXISTS favourite_scents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scent_profile_id uuid NOT NULL REFERENCES scent_profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, scent_profile_id)
);

ALTER TABLE favourite_scents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_favourites" ON favourite_scents FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "insert_own_favourites" ON favourite_scents FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "delete_own_favourites" ON favourite_scents FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
