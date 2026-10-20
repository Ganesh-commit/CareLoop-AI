import React, { useState } from 'react';
import { Heart, Sparkles, AlertCircle, ArrowRight, ShieldCheck, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export const LoginPage: React.FC<{ onNavigateToRegister: () => void }> = ({ onNavigateToRegister }) => {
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
      await demoLogin(role);
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-slate-100 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-0 -left-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10 px-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-brand-500/30">
          <Heart className="w-8 h-8 fill-current" />
        </div>
        <h2 className="mt-4 text-2xl sm:text-3xl font-black tracking-tight text-white">
          CareLoop AI
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Agentic Care Coordination Assistant for Families & Care Teams
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg z-10 px-4">
        <div className="bg-slate-850/90 backdrop-blur-xl border border-slate-700/80 py-8 px-6 sm:px-10 shadow-2xl rounded-3xl space-y-6">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Demo Sandbox Quick 1-Click Login Section */}
          {isDemoMode && (
            <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-inner">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Demo Sandbox 1-Click Login
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Explore full functionality without entering credentials. Select a fictional role:
              </p>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleDemoLogin('admin')}
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-indigo-400/50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-indigo-300">Dr. Sarah J.</p>
                  <span className="text-[10px] text-indigo-400 font-semibold block mt-0.5">Org Admin</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleDemoLogin('coordinator')}
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-emerald-400/50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-emerald-300">Marcus Chen</p>
                  <span className="text-[10px] text-emerald-400 font-semibold block mt-0.5">Coordinator</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleDemoLogin('caregiver')}
                  className="p-3 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-teal-400/50 text-left transition-all group"
                >
                  <p className="text-xs font-bold text-white group-hover:text-teal-300">Maya Patel</p>
                  <span className="text-[10px] text-teal-400 font-semibold block mt-0.5">Caregiver</span>
                </button>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-850 px-3 text-slate-500 font-semibold tracking-wider">
                Or Sign In with Email
              </span>
            </div>
          </div>

          {/* Standard Login Form */}
          <form onSubmit={handleStandardLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isLoading ? 'Signing In...' : 'Sign In to Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Link to Register */}
          <div className="text-center text-xs text-slate-400">
            Need to register a new family care circle?{' '}
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="font-bold text-brand-400 hover:text-brand-300 underline"
            >
              Create Account
            </button>
          </div>
        </div>

        <div className="mt-4 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Non-clinical care coordination platform &bull; End-to-end scoped access</span>
        </div>
      </div>
    </div>
  );
};
