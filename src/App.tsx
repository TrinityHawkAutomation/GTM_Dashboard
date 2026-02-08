import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { AuthPage } from './components/auth/AuthPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { DashboardHome } from './components/dashboard/DashboardHome';
import { RevenueModels } from './components/revenue/RevenueModels';
import { Forecasting } from './components/forecasting/Forecasting';
import { PricingTiers } from './components/pricing/PricingTiers';
import { Integrations } from './components/integrations/Integrations';
import { Team } from './components/team/Team';
import { SettingsPage } from './components/settings/SettingsPage';

function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardHome />;
      case 'revenue-models':
        return <RevenueModels />;
      case 'forecasting':
        return <Forecasting />;
      case 'pricing':
        return <PricingTiers />;
      case 'integrations':
        return <Integrations />;
      case 'team':
        return <Team />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <DashboardLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
