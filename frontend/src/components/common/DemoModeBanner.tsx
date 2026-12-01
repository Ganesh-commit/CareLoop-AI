import React from 'react';
import { Sparkles, Info, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DemoModeBanner: React.FC<{ onNavigateToSettings?: () => void }> = ({ onNavigateToSettings }) => {
  const { isDemoMode, user } = useAuth();

  if (!isDemoMode) return null;

  return (
    <div className="bg-slate-900 text-white px-4 py-2.5 text-xs sm:text-sm font-medium border-b border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-2 z-30">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-royal-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-royal-500"></span>
        </span>
        <span className="bg-royal-600/30 text-royal-200 px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-wide uppercase border border-royal-400/30">
          Sandbox Active
        </span>
        <span className="text-slate-300 hidden md:inline">
          Running with fictional care records for Eleanor Vance (79).
        </span>
        <span className="text-slate-300 md:hidden">
          Fictional demo data active.
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-slate-400 text-xs hidden lg:inline">
          Active session: <strong className="text-white">{user?.name}</strong> ({user?.role})
        </span>
        {onNavigateToSettings && (
          <button
            onClick={onNavigateToSettings}
            className="inline-flex items-center gap-1 text-royal-300 hover:text-white text-xs font-semibold"
          >
            Settings & Diagnostics <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
