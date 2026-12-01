import React, { useState } from 'react';
import { Sidebar, NavPage } from './Sidebar';
import { Header } from './Header';
import { DemoModeBanner } from '../common/DemoModeBanner';
import { InteractiveDemoBar } from '../common/InteractiveDemoBar';
import { useAuth } from '../../context/AuthContext';

interface AppLayoutProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  title: string;
  subtitle?: string;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onExitDemo?: () => void;
  onNavigateToRegister?: () => void;
  onNavigateToLogin?: () => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentPage,
  onNavigate,
  title,
  subtitle,
  searchTerm,
  onSearchChange,
  onExitDemo,
  onNavigateToRegister,
  onNavigateToLogin,
  children,
}) => {
  const { isDemoSession, exitDemo } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleExitDemo = () => {
    if (onExitDemo) {
      onExitDemo();
    } else {
      exitDemo();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Demo Banner: Show InteractiveDemoBar if in demo session */}
      {isDemoSession ? (
        <InteractiveDemoBar
          onExitDemo={handleExitDemo}
          onNavigateToRegister={onNavigateToRegister || (() => {})}
          onNavigateToLogin={onNavigateToLogin || (() => {})}
        />
      ) : (
        <DemoModeBanner onNavigateToSettings={() => onNavigate('settings')} />
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex flex-shrink-0">
          <Sidebar
            currentPage={currentPage}
            onNavigate={(p) => {
              onNavigate(p);
              setIsMobileMenuOpen(false);
            }}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed((v) => !v)}
          />
        </div>

        {/* Mobile Sidebar Backdrop & Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 shadow-2xl z-50">
              <Sidebar
                currentPage={currentPage}
                onNavigate={(p) => {
                  onNavigate(p);
                  setIsMobileMenuOpen(false);
                }}
                isCollapsed={false}
                onToggleCollapse={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header
            title={title}
            subtitle={subtitle}
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            onToggleMobileMenu={() => setIsMobileMenuOpen((v) => !v)}
            onNavigateToAI={() => onNavigate('ai')}
          />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
