import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { TrendingUp, DollarSign, Users, Activity } from 'lucide-react';

export function DashboardHome() {
  const { organization } = useAuth();
  const [stats, setStats] = useState({
    totalModels: 0,
    totalScenarios: 0,
    activePricingTiers: 0,
    activeIntegrations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [organization?.id]);

  const loadStats = async () => {
    if (!organization?.id) return;

    try {
      const [modelsRes, scenariosRes, pricingRes, integrationsRes] = await Promise.all([
        supabase.from('revenue_models').select('id', { count: 'exact', head: true }).eq('organization_id', organization.id),
        supabase.from('forecast_scenarios').select('id', { count: 'exact', head: true }).eq('organization_id', organization.id),
        supabase.from('pricing_tiers').select('id', { count: 'exact', head: true }).eq('organization_id', organization.id).eq('is_active', true),
        supabase.from('integrations').select('id', { count: 'exact', head: true }).eq('organization_id', organization.id).eq('is_active', true),
      ]);

      setStats({
        totalModels: modelsRes.count || 0,
        totalScenarios: scenariosRes.count || 0,
        activePricingTiers: pricingRes.count || 0,
        activeIntegrations: integrationsRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const accentColor = organization?.accent_color || '#10B981';

  const statCards = [
    { label: 'Revenue Models', value: stats.totalModels, icon: TrendingUp, color: '#3B82F6' },
    { label: 'Active Scenarios', value: stats.totalScenarios, icon: Activity, color: accentColor },
    { label: 'Pricing Tiers', value: stats.activePricingTiers, icon: DollarSign, color: '#F59E0B' },
    { label: 'Integrations', value: stats.activeIntegrations, icon: Users, color: '#8B5CF6' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome back!</h2>
        <p className="text-gray-600 dark:text-gray-400">Here's an overview of your sales and revenue operations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: `${stat.color}15` }}
                >
                  <Icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-3 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-lg transition-colors">
              Create New Revenue Model
            </button>
            <button className="w-full text-left px-4 py-3 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300 rounded-lg transition-colors">
              Build Forecast Scenario
            </button>
            <button className="w-full text-left px-4 py-3 bg-orange-50 dark:bg-orange-900/30 hover:bg-orange-100 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-300 rounded-lg transition-colors">
              Configure Integration
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Getting Started</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center text-sm font-medium flex-shrink-0">
                1
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Connect your integrations</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Link HubSpot, Apollo, and Google Sheets</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center text-sm font-medium flex-shrink-0">
                2
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Import historical data</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Sync past revenue and sales metrics</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center text-sm font-medium flex-shrink-0">
                3
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Create your first model</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Build revenue models and scenarios</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
