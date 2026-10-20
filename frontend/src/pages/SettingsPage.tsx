import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Key,
  Database,
  Bot,
  AlertCircle,
  CheckCircle2,
  Save,
  Info,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/common/Badge';

export const SettingsPage: React.FC = () => {
  const { user, organization, refreshUser } = useAuth();
  const [diagnostics, setDiagnostics] = useState<any>(null);
  const [recipientName, setRecipientName] = useState('');
  const [recipientAge, setRecipientAge] = useState<number | ''>('');
  const [recipientNotes, setRecipientNotes] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchSettings = async () => {
    try {
      const res: any = await api.get('/settings');
      if (res.data) {
        setDiagnostics(res.data.diagnostics);
        if (res.data.organization) {
          const org = res.data.organization;
          setRecipientName(org.recipientName || '');
          setRecipientAge(org.recipientAge || '');
          setRecipientNotes(org.recipientNotes || '');
          if (org.emergencyContact) {
            setEmergencyName(org.emergencyContact.name || '');
            setEmergencyPhone(org.emergencyContact.phone || '');
          }
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.role !== 'admin') {
      setError('Only Organization Admins can modify organization settings.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      setMessage('');

      await api.put('/settings/organization', {
        recipientName,
        recipientAge: recipientAge ? Number(recipientAge) : undefined,
        recipientNotes,
        emergencyContact: {
          name: emergencyName,
          relationship: 'Primary Contact',
          phone: emergencyPhone,
        },
      });

      setMessage('Organization settings updated successfully.');
      refreshUser();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update organization settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">System Settings & Configuration</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          User profile, care recipient preferences, and environment credential diagnostics.
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Diagnostics / Credentials Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Key className="w-5 h-5 text-brand-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Environment & Integration Diagnostics</h3>
            <p className="text-xs text-slate-500">Live operational status of external services and storage</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
              Demo Mode Status
            </span>
            <div className="mt-2 flex items-center gap-1.5 font-bold text-sm text-slate-900">
              <span className={`w-2 h-2 rounded-full ${diagnostics?.demoMode ? 'bg-emerald-500' : 'bg-slate-400'}`} />
              <span>{diagnostics?.demoMode ? 'Active (Sandbox)' : 'Inactive'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {diagnostics?.demoMode
                ? 'Credential-free local sandbox evaluation enabled.'
                : 'Production credentials enforced.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
              Database Layer
            </span>
            <div className="mt-2 flex items-center gap-1.5 font-bold text-sm text-slate-900">
              <Database className="w-4 h-4 text-brand-600" />
              <span>{diagnostics?.isMongoConnected ? 'MongoDB (Connected)' : 'In-Memory Demo Store'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {diagnostics?.isMongoConnected
                ? 'Persistent MongoDB document storage active.'
                : 'Simulated memory storage (zero DB credentials required).'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
              AI LLM Engine
            </span>
            <div className="mt-2 flex items-center gap-1.5 font-bold text-sm text-slate-900">
              <Bot className="w-4 h-4 text-emerald-600" />
              <span>{diagnostics?.hasOpenAIKey ? 'OpenAI API Connected' : 'Demo Rule-Based Agent'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {diagnostics?.hasOpenAIKey
                ? `Model: ${diagnostics?.openAIModel}`
                : 'Local intelligent agent simulation (No API key needed).'}
            </p>
          </div>
        </div>

        {/* Configuration Guide */}
        <div className="mt-4 p-4 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-950 space-y-2">
          <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-emerald-600" />
            How to configure live credentials when ready:
          </h4>
          <ol className="list-decimal list-inside space-y-1 text-emerald-900/90 leading-relaxed">
            <li>
              Copy <code className="bg-white/80 px-1 py-0.5 rounded border border-emerald-200">backend/.env.example</code> to <code className="bg-white/80 px-1 py-0.5 rounded border border-emerald-200">backend/.env</code>.
            </li>
            <li>
              Add your <strong>MongoDB URI</strong> (<code className="bg-white/80 px-1 py-0.5 rounded border border-emerald-200">MONGODB_URI=mongodb+srv://...</code>).
            </li>
            <li>
              Add your <strong>OpenAI API Key</strong> (<code className="bg-white/80 px-1 py-0.5 rounded border border-emerald-200">OPENAI_API_KEY=sk-...</code>).
            </li>
            <li>
              Set <code className="bg-white/80 px-1 py-0.5 rounded border border-emerald-200">DEMO_MODE=false</code> and restart the backend server.
            </li>
          </ol>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <User className="w-5 h-5 text-brand-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Your Account Details</h3>
            <p className="text-xs text-slate-500">Current authenticated session credentials</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block">Full Name:</span>
            <p className="font-semibold text-slate-900 text-sm mt-0.5">{user?.name}</p>
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block">Email Address:</span>
            <p className="font-semibold text-slate-900 text-sm mt-0.5">{user?.email}</p>
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block">Role & Permissions:</span>
            <div className="mt-1">
              <RoleBadge role={user?.role || 'caregiver'} />
            </div>
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block">Organization ID:</span>
            <p className="font-mono text-slate-600 mt-1">{user?.organizationId}</p>
          </div>
        </div>
      </div>

      {/* Organization & Care Recipient Settings */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Shield className="w-5 h-5 text-brand-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Care Circle & Recipient Profile</h3>
            <p className="text-xs text-slate-500">Non-clinical details for the person receiving daily support</p>
          </div>
        </div>

        <form onSubmit={handleSaveOrganization} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Recipient Name
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Recipient Age
              </label>
              <input
                type="number"
                disabled={user?.role !== 'admin'}
                value={recipientAge}
                onChange={(e) => setRecipientAge(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              General Non-Clinical Support Notes & Preferences
            </label>
            <textarea
              rows={3}
              disabled={user?.role !== 'admin'}
              value={recipientNotes}
              onChange={(e) => setRecipientNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Emergency Contact Name
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Emergency Contact Phone
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 disabled:opacity-60"
              />
            </div>
          </div>

          {user?.role === 'admin' ? (
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">
              Organization Admin permissions required to modify care circle profile.
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
