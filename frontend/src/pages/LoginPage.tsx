import React, { useState } from 'react';
import { Heart, AlertCircle, ArrowRight, ShieldCheck, Lock, Mail, ArrowLeft, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface LoginPageProps {
  onNavigateToRegister: () => void;
  onNavigateToHome?: () => void;
  onStartDemo?: (role?: UserRole) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateToRegister,
  onNavigateToHome,
  onStartDemo,
}) => {
  const { login, demoLogin, isDemoMode, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleStandardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please provide your email and password.');
      return;
    }

    try {
      setError('');
      await login(email.trim(), password.trim());
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    try {
      setError('');
      if (onStartDemo) {
        onStartDemo(role);
      } else {
        await demoLogin(role);
      }
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-900 relative overflow-hidden">
      {/* Background subtle radial warmth */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-royal-100/40 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Bar with Back to Home button */}
      <div className="absolute top-5 left-5 z-20">
        {onNavigateToHome && (
          <button
            onClick={onNavigateToHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white border border-slate-300 hover:bg-slate-50 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        )}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4 relative z-10">
        <div className="w-11 h-11 mx-auto rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md shadow-slate-900/15">
          <Heart className="w-5 h-5 fill-current" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950">
          Sign In to CareLoop AI
        </h2>
        <p className="mt-1.5 text-xs text-slate-600 font-medium">
          Agentic care coordination assistant for families & care teams
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 relative z-10">
        <div className="bg-white border border-slate-200 py-6 px-6 sm:px-8 rounded-2xl shadow-xl space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Demo Sandbox Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Interactive Demo Access</span>
              <span className="text-[10px] text-royal-700 font-semibold bg-royal-50 border border-royal-200 px-1.5 py-0.5 rounded">No login needed</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              Explore Eleanor Vance's care circle instantly with pre-seeded data:
            </p>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoLogin('admin')}
                className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-left transition-colors shadow-xs"
              >
                <p className="text-xs font-bold text-slate-900 truncate">Dr. Sarah</p>
                <span className="text-[10px] text-slate-500 font-medium block">Family Admin</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoLogin('coordinator')}
                className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-left transition-colors shadow-xs"
              >
                <p className="text-xs font-bold text-slate-900 truncate">Marcus C.</p>
                <span className="text-[10px] text-slate-500 font-medium block">Coordinator</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoLogin('caregiver')}
                className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-left transition-colors shadow-xs"
              >
                <p className="text-xs font-bold text-slate-900 truncate">Maya P.</p>
                <span className="text-[10px] text-slate-500 font-medium block">Caregiver</span>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-200"></div>
            <span className="absolute px-3 bg-white text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Or sign in with account
            </span>
          </div>

          {/* Standard Login Form */}
          <form onSubmit={handleStandardLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="admin@careloop.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-slate-900/15 disabled:opacity-50"
            >
              <span>{isLoading ? 'Signing in...' : 'Sign in to workspace'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Link to Register */}
          <div className="pt-2 text-center text-xs text-slate-600 font-medium">
            Need to register a new care circle?{' '}
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="text-royal-600 hover:text-royal-800 font-bold"
            >
              Create account
            </button>
          </div>
        </div>

        <div className="mt-4 text-center text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Non-clinical care coordination platform</span>
        </div>
      </div>
    </div>
  );
};
