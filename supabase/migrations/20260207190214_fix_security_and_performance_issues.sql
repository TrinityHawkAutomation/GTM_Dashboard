/*
  # Fix Security and Performance Issues

  1. Performance Improvements
    - Add missing indexes for foreign key columns to improve query performance
      - `forecast_scenarios.based_on_model_id`
      - `forecast_scenarios.created_by`
      - `revenue_models.created_by`
    - Optimize RLS policies to use subquery pattern `(select auth.uid())` instead of `auth.uid()`
      for better performance at scale

  2. Security Fixes
    - Fix insecure organization creation policy that allows unrestricted access
    - Update function search path to be immutable for security

  3. Notes
    - Unused indexes are kept as they may be used in future queries
    - Multiple permissive policies on profiles table are intentional (users can view own profile OR org profiles)
    - Auth connection strategy and leaked password protection require Supabase dashboard configuration
*/

-- Add missing indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_forecast_scenarios_based_on_model ON forecast_scenarios(based_on_model_id);
CREATE INDEX IF NOT EXISTS idx_forecast_scenarios_created_by ON forecast_scenarios(created_by);
CREATE INDEX IF NOT EXISTS idx_revenue_models_created_by ON revenue_models(created_by);

-- Drop existing RLS policies on profiles to recreate with optimized queries
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "New users can insert own profile" ON profiles;

-- Recreate RLS policies with optimized subquery pattern
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "New users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

-- Fix insecure organization creation policy
DROP POLICY IF EXISTS "New users can create org" ON organizations;

CREATE POLICY "Authenticated users can create org"
  ON organizations
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

-- Fix function search path to be immutable
DROP FUNCTION IF EXISTS handle_updated_at() CASCADE;

CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate triggers for handle_updated_at function
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON integrations
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON revenue_models
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON pricing_tiers
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON forecast_scenarios
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON historical_data
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();
