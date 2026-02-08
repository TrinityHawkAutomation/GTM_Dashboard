import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';
import { Plus, TrendingUp, Edit, Trash2, BarChart3 } from 'lucide-react';

type ForecastScenario = Database['public']['Tables']['forecast_scenarios']['Row'];
type RevenueModel = Database['public']['Tables']['revenue_models']['Row'];

export function Forecasting() {
  const { organization, profile } = useAuth();
  const [scenarios, setScenarios] = useState<ForecastScenario[]>([]);
  const [models, setModels] = useState<RevenueModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingScenario, setEditingScenario] = useState<ForecastScenario | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    based_on_model_id: '',
    growth_rate: '',
    conversion_rate: '',
    churn_rate: '',
  });

  useEffect(() => {
    loadData();
  }, [organization?.id]);

  const loadData = async () => {
    if (!organization?.id) return;

    try {
      const [scenariosRes, modelsRes] = await Promise.all([
        supabase
          .from('forecast_scenarios')
          .select('*')
          .eq('organization_id', organization.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('revenue_models')
          .select('*')
          .eq('organization_id', organization.id)
      ]);

      if (scenariosRes.error) throw scenariosRes.error;
      if (modelsRes.error) throw modelsRes.error;

      setScenarios(scenariosRes.data || []);
      setModels(modelsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveScenario = async () => {
    if (!organization?.id || !profile?.id) return;

    const assumptions = {
      growth_rate: parseFloat(formData.growth_rate) || 0,
      conversion_rate: parseFloat(formData.conversion_rate) || 0,
      churn_rate: parseFloat(formData.churn_rate) || 0,
    };

    try {
      if (editingScenario) {
        const { error } = await supabase
          .from('forecast_scenarios')
          .update({
            name: formData.name,
            description: formData.description,
            based_on_model_id: formData.based_on_model_id || null,
            assumptions,
          })
          .eq('id', editingScenario.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('forecast_scenarios')
          .insert({
            organization_id: organization.id,
            name: formData.name,
            description: formData.description,
            based_on_model_id: formData.based_on_model_id || null,
            assumptions,
            created_by: profile.id,
          });

        if (error) throw error;
      }

      setShowCreateModal(false);
      setEditingScenario(null);
      setFormData({
        name: '',
        description: '',
        based_on_model_id: '',
        growth_rate: '',
        conversion_rate: '',
        churn_rate: '',
      });
      loadData();
    } catch (error) {
      console.error('Error saving forecast scenario:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this forecast scenario?')) return;

    try {
      const { error } = await supabase
        .from('forecast_scenarios')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting forecast scenario:', error);
    }
  };

  const openEditModal = (scenario: ForecastScenario) => {
    setEditingScenario(scenario);
    const assumptions = scenario.assumptions as { growth_rate?: number; conversion_rate?: number; churn_rate?: number } || {};
    setFormData({
      name: scenario.name,
      description: scenario.description || '',
      based_on_model_id: scenario.based_on_model_id || '',
      growth_rate: assumptions.growth_rate?.toString() || '',
      conversion_rate: assumptions.conversion_rate?.toString() || '',
      churn_rate: assumptions.churn_rate?.toString() || '',
    });
    setShowCreateModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Forecast Scenarios</h2>
          <p className="text-gray-600">Model different scenarios with custom assumptions</p>
        </div>
        <button
          onClick={() => {
            setEditingScenario(null);
            setFormData({
              name: '',
              description: '',
              based_on_model_id: '',
              growth_rate: '',
              conversion_rate: '',
              churn_rate: '',
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          New Scenario
        </button>
      </div>

      {scenarios.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No forecast scenarios yet</h3>
          <p className="text-gray-600 mb-6">Create your first scenario to start modeling outcomes</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Create Scenario
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scenarios.map((scenario) => {
            const assumptions = scenario.assumptions as { growth_rate?: number; conversion_rate?: number; churn_rate?: number } || {};
            const baseModel = models.find(m => m.id === scenario.based_on_model_id);

            return (
              <div key={scenario.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(scenario)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(scenario.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{scenario.name}</h3>
                {scenario.description && (
                  <p className="text-sm text-gray-600 mb-4">{scenario.description}</p>
                )}

                {baseModel && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Based on</p>
                    <p className="text-sm font-medium text-gray-900">{baseModel.name}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Growth Rate</span>
                    <span className="font-medium text-gray-900">{assumptions.growth_rate || 0}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Conversion Rate</span>
                    <span className="font-medium text-gray-900">{assumptions.conversion_rate || 0}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Churn Rate</span>
                    <span className="font-medium text-gray-900">{assumptions.churn_rate || 0}%</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Created {new Date(scenario.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {editingScenario ? 'Edit Forecast Scenario' : 'Create Forecast Scenario'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scenario Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Best Case Scenario"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe this scenario..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Revenue Model
                </label>
                <select
                  value={formData.based_on_model_id}
                  onChange={(e) => setFormData({ ...formData, based_on_model_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">None</option>
                  {models.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3">Assumptions</h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Growth Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.growth_rate}
                      onChange={(e) => setFormData({ ...formData, growth_rate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="15.0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Conversion Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.conversion_rate}
                      onChange={(e) => setFormData({ ...formData, conversion_rate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="25.0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Churn Rate (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.churn_rate}
                      onChange={(e) => setFormData({ ...formData, churn_rate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="5.0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveScenario}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {editingScenario ? 'Save Changes' : 'Create Scenario'}
                </button>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingScenario(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
