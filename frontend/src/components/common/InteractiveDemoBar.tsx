import React, { useState } from 'react';
import { ArrowRight, Home, Check, Info, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface InteractiveDemoBarProps {
  onExitDemo: () => void;
  onNavigateToRegister: () => void;
  onNavigateToLogin: () => void;
}

export const InteractiveDemoBar: React.FC<InteractiveDemoBarProps> = ({
  onExitDemo,
  onNavigateToRegister,
}) => {
  const { user, demoLogin, isLoading } = useAuth();
  const [showSandboxNotice, setShowSandboxNotice] = useState(false);

  const demoRoles: Array<{ role: UserRole; name: string; title: string }> = [
    {
      role: 'admin',
      name: 'Dr. Sarah Jenkins',
      title: 'Family Admin',
    },
    {
      role: 'coordinator',
      name: 'Marcus Chen',
      title: 'Coordinator',
    },
    {
      role: 'caregiver',
      name: 'Maya Patel',
      title: 'Caregiver',
    },
  ];

  return (
    <div className="bg-slate-900 text-white border-b border-slate-800 text-xs sticky top-0 z-40 px-4 sm:px-6 py-2.5 transition-all shadow-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        {/* Left: Status & Sandbox Info */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center md:justify-start">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-royal-600/30 border border-royal-400/40 text-royal-200 font-semibold shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-royal-300" />
            <span>Interactive Demo Sandbox</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-300">
            <span>Recipient:</span>
            <span className="text-white font-bold">Eleanor Vance (79)</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-300">Sample Records</span>
          </div>

          <button
            onClick={() => setShowSandboxNotice((v) => !v)}
            className="text-slate-400 hover:text-white transition-colors"
            title="Demo Sandbox Details"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center: Role Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <span className="text-[11px] font-semibold text-slate-400 px-2.5 hidden lg:inline">
            Switch Demo Role:
          </span>
          {demoRoles.map((item) => {
            const isActive = user?.role === item.role;
            return (
              <button
                key={item.role}
                disabled={isLoading}
                onClick={() => demoLogin(item.role)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-royal-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-850'
                }`}
                title={`Switch view to ${item.name} (${item.title})`}
              >
                <span>{item.name.split(' ')[0]}</span>
                <span className="text-[10px] text-slate-300">({item.title})</span>
                {isActive && <Check className="w-3 h-3 text-white" />}
              </button>
            );
          })}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onExitDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Landing</span>
          </button>

          <button
            onClick={onNavigateToRegister}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-slate-100 text-slate-900 shadow-sm transition-all"
          >
            <span>Create Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Explanation */}
      {showSandboxNotice && (
        <div className="max-w-7xl mx-auto mt-2 p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-start justify-between gap-3 shadow-lg">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-royal-400 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              You are exploring CareLoop AI with fictional care records for Eleanor Vance.
              All actions run in an isolated sandbox. Feel free to create, schedule, reassign tasks, or switch roles to experience the full operational rhythm.
            </p>
          </div>
          <button
            onClick={() => setShowSandboxNotice(false)}
            className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-0.5 rounded hover:bg-slate-800"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
