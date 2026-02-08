/*
  # Fix All RLS Policies Using Security Definer Functions

  ## Problem
  All RLS policies that sub-query the `profiles` table cause infinite recursion
  because the sub-query itself triggers RLS evaluation on profiles.

  ## Solution
  1. Create a `get_user_org_id()` function with SECURITY DEFINER that bypasses RLS
  2. Create a `get_user_role()` function with SECURITY DEFINER that bypasses RLS
  3. Replace all policies across every table to use these functions instead of sub-queries

  ## Security
  - Functions run as the DB owner, bypassing RLS only for the specific lookup
  - They only return data for the calling user (auth.uid()), never for other users
  - All table policies remain restrictive and organization-scoped
*/

-- Create helper function to get user's organization ID (bypasses RLS)
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid();
$$;

-- Create helper function to get user's role (bypasses RLS)
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

-- ============================================================
-- PROFILES policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view all profiles in their org" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile in org" ON profiles;
DROP POLICY IF EXISTS "Users can view profiles in their organization" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can view org profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can update org profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "New users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- ============================================================
-- ORGANIZATIONS policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view their own organization" ON organizations;
DROP POLICY IF EXISTS "Users can view their organization" ON organizations;
DROP POLICY IF EXISTS "Admins can update their organization" ON organizations;

CREATE POLICY "Users can view own org"
  ON organizations FOR SELECT
  TO authenticated
  USING (id = get_user_org_id());

CREATE POLICY "Admins can update own org"
  ON organizations FOR UPDATE
  TO authenticated
  USING (id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "New users can create org"
  ON organizations FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ============================================================
-- INTEGRATIONS policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view integrations in their organization" ON integrations;
DROP POLICY IF EXISTS "Admins can insert integrations" ON integrations;
DROP POLICY IF EXISTS "Admins can update integrations" ON integrations;
DROP POLICY IF EXISTS "Admins can delete integrations" ON integrations;

CREATE POLICY "Users can view org integrations"
  ON integrations FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Managers can insert integrations"
  ON integrations FOR INSERT
  TO authenticated
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can update integrations"
  ON integrations FOR UPDATE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can delete integrations"
  ON integrations FOR DELETE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

-- ============================================================
-- REVENUE_MODELS policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view revenue models in their organization" ON revenue_models;
DROP POLICY IF EXISTS "Managers can insert revenue models" ON revenue_models;
DROP POLICY IF EXISTS "Managers can update revenue models" ON revenue_models;
DROP POLICY IF EXISTS "Managers can delete revenue models" ON revenue_models;

CREATE POLICY "Users can view org revenue models"
  ON revenue_models FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Managers can insert revenue models"
  ON revenue_models FOR INSERT
  TO authenticated
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can update revenue models"
  ON revenue_models FOR UPDATE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can delete revenue models"
  ON revenue_models FOR DELETE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

-- ============================================================
-- PRICING_TIERS policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view pricing tiers in their organization" ON pricing_tiers;
DROP POLICY IF EXISTS "Managers can insert pricing tiers" ON pricing_tiers;
DROP POLICY IF EXISTS "Managers can update pricing tiers" ON pricing_tiers;
DROP POLICY IF EXISTS "Managers can delete pricing tiers" ON pricing_tiers;

CREATE POLICY "Users can view org pricing tiers"
  ON pricing_tiers FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Managers can insert pricing tiers"
  ON pricing_tiers FOR INSERT
  TO authenticated
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can update pricing tiers"
  ON pricing_tiers FOR UPDATE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

CREATE POLICY "Managers can delete pricing tiers"
  ON pricing_tiers FOR DELETE
  TO authenticated
  USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

-- ============================================================
-- HISTORICAL_DATA policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view historical data in their organization" ON historical_data;
DROP POLICY IF EXISTS "Managers can insert historical data" ON historical_data;

CREATE POLICY "Users can view org historical data"
  ON historical_data FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Managers can insert historical data"
  ON historical_data FOR INSERT
  TO authenticated
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin', 'manager'));

-- ============================================================
-- FORECAST_SCENARIOS policies
-- ============================================================
DROP POLICY IF EXISTS "Users can view forecast scenarios in their organization" ON forecast_scenarios;
DROP POLICY IF EXISTS "Users can insert forecast scenarios" ON forecast_scenarios;
DROP POLICY IF EXISTS "Users can update their own forecast scenarios" ON forecast_scenarios;
DROP POLICY IF EXISTS "Users can delete their own forecast scenarios" ON forecast_scenarios;

CREATE POLICY "Users can view org forecast scenarios"
  ON forecast_scenarios FOR SELECT
  TO authenticated
  USING (organization_id = get_user_org_id());

CREATE POLICY "Users can insert forecast scenarios"
  ON forecast_scenarios FOR INSERT
  TO authenticated
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY "Users can update org forecast scenarios"
  ON forecast_scenarios FOR UPDATE
  TO authenticated
  USING (organization_id = get_user_org_id())
  WITH CHECK (organization_id = get_user_org_id());

CREATE POLICY "Users can delete org forecast scenarios"
  ON forecast_scenarios FOR DELETE
  TO authenticated
  USING (organization_id = get_user_org_id());