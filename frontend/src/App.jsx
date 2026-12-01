import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppLayout } from './components/layout/AppLayout';
import { Heart, Sparkles } from 'lucide-react';
// Pages
import { LandingPage } from './pages/LandingPage';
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
const AppContent = () => {
    const { isAuthenticated, isLoading, organization, isDemoSession, startDemoSession, exitDemo, } = useAuth();
    const [currentView, setCurrentView] = useState(() => {
        // Check initial URL hash
        if (window.location.hash === '#login')
            return 'login';
        if (window.location.hash === '#register')
            return 'register';
        if (window.location.hash === '#demo')
            return 'workspace';
        return 'landing';
    });
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    // Synchronize hash changes (browser back/forward)
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash;
            if (hash === '#login') {
                setCurrentView('login');
            }
            else if (hash === '#register') {
                setCurrentView('register');
            }
            else if (hash === '#demo') {
                if (!isAuthenticated) {
                    startDemoSession('admin');
                }
                setCurrentView('workspace');
            }
            else if (hash === '#landing' || hash === '' || hash === '#features' || hash === '#how-it-works' || hash === '#roles' || hash === '#benefits') {
                if (!isAuthenticated || isDemoSession) {
                    setCurrentView('landing');
                }
            }
        };
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, [isAuthenticated, isDemoSession, startDemoSession]);
    // Handle starting the interactive demo
    const handleStartDemo = async (role = 'admin') => {
        try {
            await startDemoSession(role);
            setCurrentView('workspace');
            window.location.hash = '#demo';
        }
        catch (err) {
            console.error('Failed to start demo session:', err);
        }
    };
    // Handle exiting demo and returning to landing page
    const handleExitDemo = () => {
        exitDemo();
        setCurrentView('landing');
        window.location.hash = '';
    };
    const handleNavigateToLogin = () => {
        if (isDemoSession)
            exitDemo();
        setCurrentView('login');
        window.location.hash = '#login';
    };
    const handleNavigateToRegister = () => {
        if (isDemoSession)
            exitDemo();
        setCurrentView('register');
        window.location.hash = '#register';
    };
    const handleNavigateToHome = () => {
        setCurrentView('landing');
        window.location.hash = '';
    };
    // Loading Screen
    if (isLoading) {
        return (<div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-xl animate-pulse">
          <Heart className="w-9 h-9 fill-current"/>
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold tracking-tight">CareLoop AI</h2>
          <p className="text-xs text-slate-400 mt-1">Initializing secure care coordination workspace...</p>
        </div>
      </div>);
    }
    // 1. Registered authenticated user (non-demo) always sees their real workspace
    if (isAuthenticated && !isDemoSession) {
        // fall through to render the workspace below
    }
    else if (!isAuthenticated || currentView === 'landing' || currentView === 'login' || currentView === 'register') {
        // 2. Public Visitor Experience
        if (currentView === 'login') {
            return (<LoginPage onNavigateToRegister={handleNavigateToRegister} onNavigateToHome={handleNavigateToHome} onStartDemo={handleStartDemo}/>);
        }
        if (currentView === 'register') {
            return (<RegisterPage onNavigateToLogin={handleNavigateToLogin} onNavigateToHome={handleNavigateToHome} onStartDemo={handleStartDemo}/>);
        }
        // Default: Public SaaS Landing Page
        return (<LandingPage onStartDemo={handleStartDemo} onNavigateToLogin={handleNavigateToLogin} onNavigateToRegister={handleNavigateToRegister}/>);
    }
    // 3. Interactive Demo or Registered Authenticated Workspace
    const pageTitles = {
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
                return <DashboardPage onNavigate={setCurrentPage} searchTerm={searchTerm}/>;
            case 'tasks':
                return <TasksPage searchTerm={searchTerm}/>;
            case 'schedule':
                return <SchedulePage searchTerm={searchTerm}/>;
            case 'team':
                return <CareTeamPage searchTerm={searchTerm}/>;
            case 'handoffs':
                return <HandoffsPage searchTerm={searchTerm}/>;
            case 'ai':
                return <AIAssistantPage />;
            case 'summary':
                return <DailySummaryPage />;
            case 'activity':
                return <ActivityHistoryPage searchTerm={searchTerm}/>;
            case 'settings':
                return <SettingsPage />;
            default:
                return <DashboardPage onNavigate={setCurrentPage} searchTerm={searchTerm}/>;
        }
    };
    return (<AppLayout currentPage={currentPage} onNavigate={setCurrentPage} title={pageTitles[currentPage]?.title || 'CareLoop AI'} subtitle={pageTitles[currentPage]?.subtitle} searchTerm={searchTerm} onSearchChange={setSearchTerm} onExitDemo={handleExitDemo} onNavigateToRegister={handleNavigateToRegister} onNavigateToLogin={handleNavigateToLogin}>
      {renderActivePage()}

      {/* Floating AI Quick Assistant Button */}
      {currentPage !== 'ai' && (<button onClick={() => setCurrentPage('ai')} className="fixed bottom-6 right-6 p-4 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2.5 z-30 group" title="Open AI Assistant">
          <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform"/>
          <span className="font-bold text-xs pr-1">Ask AI Assistant</span>
        </button>)}
    </AppLayout>);
};
export const App = () => {
    return (<AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>);
};
export default App;
