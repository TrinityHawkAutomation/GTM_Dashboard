import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';
import { Plus, FileSpreadsheet, Edit, Trash2, ExternalLink } from 'lucide-react';

type RevenueModel = Database['public']['Tables']['revenue_models']['Row'];

export function RevenueModels() {
  const { organization, profile } = useAuth();
  const [models, setModels] = useState<RevenueModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingModel, setEditingModel] = useState<RevenueModel | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    google_sheet_id: '',
  });

  const canEdit = profile?.role === 'admin' || profile?.role === 'manager';

  useEffect(() => {
    loadModels();
  }, [organization?.id]);

  const loadModels = async () => {
    if (!organization?.id) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const { data, error: queryError } = await supabase
        .from('revenue_models')
        .select('*')
        .eq('organization_id', organization.id)
        .order('created_at', { ascending: false });

      if (queryError) {
        console.error('Query error:', queryError);
        setError(`Database error: ${queryError.message}`);
        throw queryError;
      }
      setModels(data || []);
    } catch (err) {
      console.error('Error loading revenue models:', err);
      setError(err instanceof Error ? err.message : 'Failed to load revenue models');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveModel = async () => {
    if (!organization?.id || !profile?.id) return;

    try {
      if (editingModel) {
        const { error } = await supabase
          .from('revenue_models')
          .update({
            name: formData.name,
            description: formData.description,
            google_sheet_id: formData.google_sheet_id,
          })
          .eq('id', editingModel.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('revenue_models')
          .insert({
            organization_id: organization.id,
            name: formData.name,
            description: formData.description,
            google_sheet_id: formData.google_sheet_id,
            created_by: profile.id,
          });

        if (error) throw error;
      }

      setShowCreateModal(false);
      setEditingModel(null);
      setFormData({ name: '', description: '', google_sheet_id: '' });
      loadModels();
    } catch (error) {
      console.error('Error saving revenue model:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this revenue model?')) return;

    try {
      const { error } = await supabase
        .from('revenue_models')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadModels();
    } catch (error) {
      console.error('Error deleting revenue model:', error);
    }
  };

  const openEditModal = (model: RevenueModel) => {
    setEditingModel(model);
    setFormData({
      name: model.name,
      description: model.description || '',
      google_sheet_id: model.google_sheet_id || '',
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
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          <p className="text-xs text-red-600 dark:text-red-400 mt-1">Check the browser console for more details.</p>
        </div>
      )}

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Revenue Models</h2>
          <p className="text-gray-600 dark:text-gray-400">Create and manage your revenue forecasting models</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingModel(null);
              setFormData({ name: '', description: '', google_sheet_id: '' });
              setShowCreateModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            New Model
          </button>
        )}
      </div>

      {models.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <FileSpreadsheet className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No revenue models yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Create your first revenue model to start forecasting</p>
          {canEdit && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Model
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model) => (
            <div key={model.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                  <FileSpreadsheet className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                {canEdit && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(model)}
                      className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(model.id)}
                      className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{model.name}</h3>
              {model.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{model.description}</p>
              )}

              {model.google_sheet_id && (
                <a
                  href={`https://docs.google.com/spreadsheets/d/${model.google_sheet_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in Google Sheets
                </a>
              )}

              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Created {new Date(model.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              {editingModel ? 'Edit Revenue Model' : 'Create Revenue Model'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Model Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Q1 2024 Revenue Model"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Describe this revenue model..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Google Sheet ID
                </label>
                <input
                  type="text"
                  value={formData.google_sheet_id}
                  onChange={(e) => setFormData({ ...formData, google_sheet_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  The ID from your Google Sheets URL
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSaveModel}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  {editingModel ? 'Save Changes' : 'Create Model'}
                </button>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingModel(null);
                    setFormData({ name: '', description: '', google_sheet_id: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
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
