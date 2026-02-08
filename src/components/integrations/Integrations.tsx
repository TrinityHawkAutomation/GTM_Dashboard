import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';
import { Plug, Check, X, Settings, RefreshCw } from 'lucide-react';

type Integration = Database['public']['Tables']['integrations']['Row'];

export function Integrations() {
  const { organization, profile } = useAuth();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingIntegration, setEditingIntegration] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const canEdit = profile?.role === 'admin' || profile?.role === 'manager';

  useEffect(() => {
    loadIntegrations();
  }, [organization?.id]);

  const loadIntegrations = async () => {
    if (!organization?.id) return;

    try {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('organization_id', organization.id)
        .order('provider');

      if (error) throw error;
      setIntegrations(data || []);
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIntegration = async (provider: string) => {
    if (!organization?.id) return;

    try {
      const existingIntegration = integrations.find(i => i.provider === provider);

      if (existingIntegration) {
        const { error } = await supabase
          .from('integrations')
          .update({
            credentials: formData,
            is_active: true,
          })
          .eq('id', existingIntegration.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('integrations')
          .insert({
            organization_id: organization.id,
            provider: provider as 'hubspot' | 'apollo' | 'google_sheets',
            credentials: formData,
            is_active: true,
          });

        if (error) throw error;
      }

      setEditingIntegration(null);
      setFormData({});
      loadIntegrations();
    } catch (error) {
      console.error('Error saving integration:', error);
    }
  };

  const handleToggleActive = async (integration: Integration) => {
    try {
      const { error } = await supabase
        .from('integrations')
        .update({ is_active: !integration.is_active })
        .eq('id', integration.id);

      if (error) throw error;
      loadIntegrations();
    } catch (error) {
      console.error('Error toggling integration:', error);
    }
  };

  const integrationConfigs = [
    {
      provider: 'hubspot',
      name: 'HubSpot',
      description: 'Connect your HubSpot CRM to sync deals, contacts, and revenue data',
      fields: [
        { key: 'api_key', label: 'API Key', type: 'password' },
        { key: 'portal_id', label: 'Portal ID', type: 'text' },
      ],
    },
    {
      provider: 'apollo',
      name: 'Apollo',
      description: 'Integrate with Apollo.io for prospect and account intelligence',
      fields: [
        { key: 'api_key', label: 'API Key', type: 'password' },
      ],
    },
    {
      provider: 'google_sheets',
      name: 'Google Sheets',
      description: 'Link Google Sheets for revenue models and pricing data',
      fields: [
        { key: 'client_email', label: 'Service Account Email', type: 'email' },
        { key: 'private_key', label: 'Private Key', type: 'password' },
      ],
    },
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
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Integrations</h2>
        <p className="text-gray-600">Connect your tools to sync data automatically</p>
      </div>

      <div className="space-y-6">
        {integrationConfigs.map((config) => {
          const existing = integrations.find(i => i.provider === config.provider);
          const isEditing = editingIntegration === config.provider;

          return (
            <div key={config.provider} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${existing?.is_active ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <Plug className={`w-6 h-6 ${existing?.is_active ? 'text-green-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">{config.name}</h3>
                      {existing?.is_active && (
                        <span className="px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{config.description}</p>
                    {existing?.last_sync_at && (
                      <p className="text-xs text-gray-500 mt-2">
                        Last synced: {new Date(existing.last_sync_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    {existing && (
                      <button
                        onClick={() => handleToggleActive(existing)}
                        className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        title={existing.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {existing.is_active ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingIntegration(isEditing ? null : config.provider);
                        setFormData(existing?.credentials as Record<string, string> || {});
                      }}
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Settings className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="space-y-4">
                    {config.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {field.label}
                        </label>
                        <input
                          type={field.type}
                          value={formData[field.key] || ''}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                        />
                      </div>
                    ))}

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleSaveIntegration(config.provider)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Save Configuration
                      </button>
                      <button
                        onClick={() => {
                          setEditingIntegration(null);
                          setFormData({});
                        }}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex gap-3">
          <RefreshCw className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Automatic Data Sync</h4>
            <p className="text-sm text-blue-700">
              Once configured, your integrations will automatically sync data every hour. You can also manually trigger a sync from the integration settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
