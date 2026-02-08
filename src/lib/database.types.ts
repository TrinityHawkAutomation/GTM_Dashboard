export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          logo_url: string | null
          primary_color: string
          secondary_color: string
          accent_color: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          accent_color?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          logo_url?: string | null
          primary_color?: string
          secondary_color?: string
          accent_color?: string
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          organization_id: string
          email: string
          full_name: string
          role: 'admin' | 'manager' | 'viewer'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          organization_id: string
          email: string
          full_name: string
          role?: 'admin' | 'manager' | 'viewer'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          email?: string
          full_name?: string
          role?: 'admin' | 'manager' | 'viewer'
          created_at?: string
          updated_at?: string
        }
      }
      integrations: {
        Row: {
          id: string
          organization_id: string
          provider: 'hubspot' | 'apollo' | 'google_sheets'
          credentials: Json
          config: Json
          is_active: boolean
          last_sync_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          provider: 'hubspot' | 'apollo' | 'google_sheets'
          credentials?: Json
          config?: Json
          is_active?: boolean
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          provider?: 'hubspot' | 'apollo' | 'google_sheets'
          credentials?: Json
          config?: Json
          is_active?: boolean
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      revenue_models: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          google_sheet_id: string | null
          model_data: Json
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          google_sheet_id?: string | null
          model_data?: Json
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          google_sheet_id?: string | null
          model_data?: Json
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      pricing_tiers: {
        Row: {
          id: string
          organization_id: string
          name: string
          base_price: number
          currency: string
          billing_period: 'monthly' | 'annual' | 'quarterly'
          features: Json
          limits: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          base_price: number
          currency?: string
          billing_period?: 'monthly' | 'annual' | 'quarterly'
          features?: Json
          limits?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          base_price?: number
          currency?: string
          billing_period?: 'monthly' | 'annual' | 'quarterly'
          features?: Json
          limits?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      historical_data: {
        Row: {
          id: string
          organization_id: string
          data_source: string
          period_start: string
          period_end: string
          metrics: Json
          imported_at: string
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          data_source: string
          period_start: string
          period_end: string
          metrics?: Json
          imported_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          data_source?: string
          period_start?: string
          period_end?: string
          metrics?: Json
          imported_at?: string
          created_at?: string
        }
      }
      forecast_scenarios: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          assumptions: Json
          forecast_data: Json
          based_on_model_id: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          assumptions?: Json
          forecast_data?: Json
          based_on_model_id?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          assumptions?: Json
          forecast_data?: Json
          based_on_model_id?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
