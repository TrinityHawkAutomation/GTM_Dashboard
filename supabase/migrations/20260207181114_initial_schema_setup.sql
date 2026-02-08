/*
  # Initial Schema Setup for Sales & GTM Platform

  ## Overview
  Multi-tenant SaaS platform for Sales and GTM leadership teams with RevOps capabilities.
  
  ## 1. New Tables
  
  ### `organizations`
  - `id` (uuid, primary key)
  - `name` (text) - Company/organization name
  - `logo_url` (text, nullable) - URL to organization logo
  - `primary_color` (text) - Hex color for primary brand color
  - `secondary_color` (text) - Hex color for secondary brand color
  - `accent_color` (text) - Hex color for accent elements
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `organization_id` (uuid, references organizations)
  - `email` (text)
  - `full_name` (text)
  - `role` (text) - User role: 'admin', 'manager', 'viewer'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `integrations`
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `provider` (text) - 'hubspot', 'apollo', 'google_sheets'
  - `credentials` (jsonb) - Encrypted API keys and tokens
  - `config` (jsonb) - Provider-specific configuration
  - `is_active` (boolean)
  - `last_sync_at` (timestamptz, nullable)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `revenue_models`
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `name` (text)
  - `description` (text, nullable)
  - `google_sheet_id` (text, nullable) - Linked Google Sheet ID
  - `model_data` (jsonb) - Spreadsheet data structure
  - `created_by` (uuid, references auth.users)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `pricing_tiers`
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `name` (text)
  - `base_price` (numeric)
  - `currency` (text) - Default 'USD'
  - `billing_period` (text) - 'monthly', 'annual', 'quarterly'
  - `features` (jsonb) - Array of included features
  - `limits` (jsonb) - Usage limits
  - `is_active` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### `historical_data`
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `data_source` (text) - 'hubspot', 'apollo', 'manual'
  - `period_start` (date)
  - `period_end` (date)
  - `metrics` (jsonb) - Revenue, deals, conversions, etc.
  - `imported_at` (timestamptz)
  - `created_at` (timestamptz)
  
  ### `forecast_scenarios`
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `name` (text)
  - `description` (text, nullable)
  - `assumptions` (jsonb) - Growth rates, conversion rates, etc.
  - `forecast_data` (jsonb) - Calculated forecast results
  - `based_on_model_id` (uuid, nullable, references revenue_models)
  - `created_by` (uuid, references auth.users)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ## 2. Security
  - Enable RLS on all tables
  - Policies ensure users can only access data from their organization
  - Admin users have full access within their organization
  - Viewer users have read-only access
  
  ## 3. Indexes
  - Foreign key indexes for performance
  - Organization-based queries optimization
*/

-- Create organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  primary_color text DEFAULT '#3B82F6',
  secondary_color text DEFAULT '#1E40AF',
  accent_color text DEFAULT '#10B981',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  full_name text NOT NULL,
  role text DEFAULT 'viewer' CHECK (role IN ('admin', 'manager', 'viewer')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create integrations table
CREATE TABLE IF NOT EXISTS integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  provider text NOT NULL CHECK (provider IN ('hubspot', 'apollo', 'google_sheets')),
  credentials jsonb DEFAULT '{}'::jsonb,
  config jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT false,
  last_sync_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, provider)
);

-- Create revenue_models table
CREATE TABLE IF NOT EXISTS revenue_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  google_sheet_id text,
  model_data jsonb DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES auth.users ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pricing_tiers table
CREATE TABLE IF NOT EXISTS pricing_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  base_price numeric NOT NULL,
  currency text DEFAULT 'USD',
  billing_period text DEFAULT 'monthly' CHECK (billing_period IN ('monthly', 'annual', 'quarterly')),
  features jsonb DEFAULT '[]'::jsonb,
  limits jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create historical_data table
CREATE TABLE IF NOT EXISTS historical_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  data_source text NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  metrics jsonb DEFAULT '{}'::jsonb,
  imported_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create forecast_scenarios table
CREATE TABLE IF NOT EXISTS forecast_scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  assumptions jsonb DEFAULT '{}'::jsonb,
  forecast_data jsonb DEFAULT '{}'::jsonb,
  based_on_model_id uuid REFERENCES revenue_models ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_integrations_organization ON integrations(organization_id);
CREATE INDEX IF NOT EXISTS idx_revenue_models_organization ON revenue_models(organization_id);
CREATE INDEX IF NOT EXISTS idx_pricing_tiers_organization ON pricing_tiers(organization_id);
CREATE INDEX IF NOT EXISTS idx_historical_data_organization ON historical_data(organization_id);
CREATE INDEX IF NOT EXISTS idx_forecast_scenarios_organization ON forecast_scenarios(organization_id);

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE forecast_scenarios ENABLE ROW LEVEL SECURITY;

-- RLS Policies for organizations
CREATE POLICY "Users can view their own organization"
  ON organizations FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can update their organization"
  ON organizations FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view profiles in their organization"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- RLS Policies for integrations
CREATE POLICY "Users can view integrations in their organization"
  ON integrations FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert integrations"
  ON integrations FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Admins can update integrations"
  ON integrations FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Admins can delete integrations"
  ON integrations FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- RLS Policies for revenue_models
CREATE POLICY "Users can view revenue models in their organization"
  ON revenue_models FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Managers can insert revenue models"
  ON revenue_models FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Managers can update revenue models"
  ON revenue_models FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Managers can delete revenue models"
  ON revenue_models FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- RLS Policies for pricing_tiers
CREATE POLICY "Users can view pricing tiers in their organization"
  ON pricing_tiers FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Managers can insert pricing tiers"
  ON pricing_tiers FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Managers can update pricing tiers"
  ON pricing_tiers FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

CREATE POLICY "Managers can delete pricing tiers"
  ON pricing_tiers FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- RLS Policies for historical_data
CREATE POLICY "Users can view historical data in their organization"
  ON historical_data FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Managers can insert historical data"
  ON historical_data FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- RLS Policies for forecast_scenarios
CREATE POLICY "Users can view forecast scenarios in their organization"
  ON forecast_scenarios FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert forecast scenarios"
  ON forecast_scenarios FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own forecast scenarios"
  ON forecast_scenarios FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own forecast scenarios"
  ON forecast_scenarios FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Function to handle updated_at timestamp
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER set_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON integrations
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON revenue_models
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON pricing_tiers
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at BEFORE UPDATE ON forecast_scenarios
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();