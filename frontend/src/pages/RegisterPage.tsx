import React, { useState } from 'react';
import { Heart, AlertCircle, ArrowRight, ShieldCheck, Lock, Mail, User, Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface RegisterPageProps {
  onNavigateToLogin: () => void;
  onNavigateToHome?: () => void;
  onStartDemo?: (role?: UserRole) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onNavigateToLogin,
  onNavigateToHome,
  onStartDemo,
}) => {
  const { register, isLoading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [organizationName, setOrganizationName] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setError('');
      await register({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        role,
        organizationName: organizationName.trim() || `${name.trim()}'s Care Circle`,
        recipientName: recipientName.trim() || 'Family Member',
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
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
          Create Care Circle Account
        </h2>
        <p className="mt-1.5 text-xs text-slate-600 font-medium">
          Set up a new organization for your family or care team
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 relative z-10">
        <div className="bg-white border border-slate-200 py-6 px-6 sm:px-8 rounded-2xl shadow-xl space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Your name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Dr. Sarah Jenkins"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Your role *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors font-medium"
                >
                  <option value="admin">Org Admin (Guardian)</option>
                  <option value="coordinator">Care Coordinator</option>
                  <option value="caregiver">Caregiver</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                Email address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="sarah@familycare.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                Password * (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Care circle name
                </label>
                <input
                  type="text"
                  placeholder="Jenkins Family Circle"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Care recipient name
                </label>
                <input
                  type="text"
                  placeholder="Eleanor Vance"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-royal-600 focus:ring-1 focus:ring-royal-600 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-slate-900/15 disabled:opacity-50"
            >
              <span>{isLoading ? 'Creating care circle...' : 'Create free account'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Links */}
          <div className="pt-2 border-t border-slate-200 text-center space-y-1.5 text-xs text-slate-600 font-medium">
            <div>
              Already have an account?{' '}
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="text-royal-600 hover:text-royal-800 font-bold"
              >
                Sign in
              </button>
            </div>

            {onStartDemo && (
              <div>
                Want to test first?{' '}
                <button
                  type="button"
                  onClick={() => onStartDemo('admin')}
                  className="text-slate-800 hover:text-slate-950 font-semibold underline"
                >
                  Explore demo with sample data
                </button>
              </div>
            )}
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
