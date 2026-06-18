-- Allow admins to see all admin_users rows (not just their own)
DROP POLICY IF EXISTS "admin_select_own" ON admin_users;
CREATE POLICY "admin_select_all" ON admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Allow admins to delete other admin entries (prevent self-removal at DB level is optional)
DROP POLICY IF EXISTS "admin_insert_self" ON admin_users;
CREATE POLICY "admin_insert_self" ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));

-- Allow admins to delete admin entries
CREATE POLICY "admin_delete_admin" ON admin_users FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users au WHERE au.user_id = auth.uid()));
