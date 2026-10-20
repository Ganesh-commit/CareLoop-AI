import React from 'react';
import { Sparkles, Info, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DemoModeBanner: React.FC<{ onNavigateToSettings?: () => void }> = ({ onNavigateToSettings }) => {
  const { isDemoMode, user } = useAuth();

  if (!isDemoMode) return null;

  return (
    <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-white px-4 py-2.5 text-xs sm:text-sm font-medium border-b border-emerald-800/60 shadow-inner flex flex-wrap items-center justify-between gap-2 z-30">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
        </span>
        <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide uppercase border border-emerald-500/30">
          Demo Sandbox Active
        </span>
        <span className="text-slate-200 hidden md:inline">
          Running in credential-free evaluation mode with fictional care circle records for Eleanor Vance.
        </span>
        <span className="text-slate-200 md:hidden">
          Fictional demo data active.
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-slate-300 text-xs hidden lg:inline">
          Logged in as: <strong className="text-white">{user?.name}</strong> ({user?.role})
        </span>
        {onNavigateToSettings && (
          <button
            onClick={onNavigateToSettings}
            className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 hover:underline text-xs font-semibold"
          >
            Configure Credentials <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
