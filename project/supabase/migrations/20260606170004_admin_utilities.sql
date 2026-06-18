/*
# Admin utilities

Adds:
1. A security-definer RPC `admin_exists()` that lets the anon client check whether any
   admin row exists, without exposing which user IDs are admins.
2. An RLS policy on admin_users allowing any authenticated user to INSERT their own
   user_id (needed for the first-time setup flow on the login page).
*/

-- Function: returns true if at least one admin exists
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM admin_users LIMIT 1);
$$;

GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;

-- Allow first-time admin self-registration (insert own user_id)
DROP POLICY IF EXISTS "admin_insert_self" ON admin_users;
CREATE POLICY "admin_insert_self" ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
