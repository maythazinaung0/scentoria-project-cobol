-- Create a security-definer function that checks if a user is admin
-- This bypasses RLS when called from within RLS policies, avoiding infinite recursion
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM admin_users WHERE user_id = uid);
$$;

-- Drop the recursive policies
DROP POLICY IF EXISTS "admin_select_all" ON admin_users;
DROP POLICY IF EXISTS "admin_insert_self" ON admin_users;
DROP POLICY IF EXISTS "admin_delete_admin" ON admin_users;

-- New non-recursive policies using the security-definer function
CREATE POLICY "admin_select_all" ON admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin(auth.uid()));

CREATE POLICY "admin_insert_admin" ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR is_admin(auth.uid()));

CREATE POLICY "admin_delete_admin" ON admin_users FOR DELETE
  TO authenticated
  USING (is_admin(auth.uid()));
