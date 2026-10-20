import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppLayout } from './components/layout/AppLayout';
import { NavPage } from './components/layout/Sidebar';
import { Heart, Bot, Sparkles } from 'lucide-react';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { SchedulePage } from './pages/SchedulePage';
import { CareTeamPage } from './pages/CareTeamPage';
import { HandoffsPage } from './pages/HandoffsPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { DailySummaryPage } from './pages/DailySummaryPage';
import { ActivityHistoryPage } from './pages/ActivityHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, organization } = useAuth();
  const [currentPage, setCurrentPage] = useState<NavPage>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [searchTerm, setSearchTerm] = useState('');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-xl animate-pulse">
          <Heart className="w-9 h-9 fill-current" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-tight">CareLoop AI</h2>
          <p className="text-xs text-slate-400 mt-1">Initializing secure care coordination workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authView === 'register') {
      return <RegisterPage onNavigateToLogin={() => setAuthView('login')} />;
    }
    return <LoginPage onNavigateToRegister={() => setAuthView('register')} />;
  }

  const pageTitles: Record<NavPage, { title: string; subtitle?: string }> = {
    dashboard: {
      title: 'Care Coordination Overview',
      subtitle: `Dashboard for ${organization?.recipientName || 'Family Circle'}`,
    },
    tasks: {
      title: 'Care Tasks Management',
      subtitle: 'Non-clinical activities, checklists, and assignments',
    },
    schedule: {
      title: 'Schedule & Appointments',
      subtitle: 'Medical checkups, therapy visits, and escort planning',
    },
    team: {
      title: 'Care Team Roster',
      subtitle: 'Caregiver workload, specialties, and active coverage',
    },
    handoffs: {
      title: 'Caregiver Shift Handoffs',
      subtitle: 'Non-clinical shift notes, observations, and task transfers',
    },
    ai: {
      title: 'AI Care Coordination Assistant',
      subtitle: 'Agentic assistant with controlled tool calling and action proposals',
    },
    summary: {
      title: 'Executive Daily Summary',
      subtitle: 'Automated briefing combining recorded facts and actionable advice',
    },
    activity: {
      title: 'Activity History & Audit Trail',
      subtitle: 'Structured immutable audit log of care circle events',
    },
    settings: {
      title: 'Settings & Credentials Diagnostics',
      subtitle: 'Account details, organization preferences, and system diagnostics',
    },
  };

  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setCurrentPage} searchTerm={searchTerm} />;
      case 'tasks':
        return <TasksPage searchTerm={searchTerm} />;
      case 'schedule':
        return <SchedulePage searchTerm={searchTerm} />;
      case 'team':
        return <CareTeamPage searchTerm={searchTerm} />;
      case 'handoffs':
        return <HandoffsPage searchTerm={searchTerm} />;
      case 'ai':
        return <AIAssistantPage />;
      case 'summary':
        return <DailySummaryPage />;
      case 'activity':
        return <ActivityHistoryPage searchTerm={searchTerm} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onNavigate={setCurrentPage} searchTerm={searchTerm} />;
    }
  };

  return (
    <AppLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
      title={pageTitles[currentPage]?.title || 'CareLoop AI'}
      subtitle={pageTitles[currentPage]?.subtitle}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {renderActivePage()}

      {/* Floating AI Quick Assistant Button */}
      {currentPage !== 'ai' && (
        <button
          onClick={() => setCurrentPage('ai')}
          className="fixed bottom-6 right-6 p-4 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2.5 z-30 group"
          title="Open AI Assistant"
        >
          <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="font-bold text-xs pr-1">Ask AI Assistant</span>
        </button>
      )}
    </AppLayout>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;
