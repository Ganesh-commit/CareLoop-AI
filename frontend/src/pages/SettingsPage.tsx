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
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">System settings</h2>
        <p className="text-xs text-slate-500">
          User profile, care recipient preferences, and MERN environment diagnostics
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Diagnostics / MERN Stack Status Panel */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <Database className="w-4 h-4 text-royal-600" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">MERN stack operational status</h3>
            <p className="text-xs text-slate-500">Live connectivity of MongoDB, Express engine, and AI model</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="font-medium text-slate-500 text-[11px] block">
              Database layer
            </span>
            <div className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
              <span className={`w-2 h-2 rounded-full ${diagnostics?.isMongoConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span>{diagnostics?.isMongoConnected ? 'MongoDB (Connected)' : 'In-Memory Demo Store'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {diagnostics?.isMongoConnected
                ? 'Persistent collections active.'
                : 'Local memory store.'}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="font-medium text-slate-500 text-[11px] block">
              Operating mode
            </span>
            <div className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
              <span>{diagnostics?.demoMode ? 'Sandbox' : 'Production'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {diagnostics?.demoMode ? 'Sample records' : 'Real database live'}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="font-medium text-slate-500 text-[11px] block">
              AI assistant engine
            </span>
            <div className="mt-1 flex items-center gap-1.5 font-medium text-slate-900">
              <Bot className="w-3.5 h-3.5 text-slate-600" />
              <span>{diagnostics?.hasOpenAIKey ? 'OpenAI live' : 'Rule-based agent'}</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {diagnostics?.hasOpenAIKey ? diagnostics?.openAIModel : 'Local deterministic tools'}
            </p>
          </div>
        </div>
      </div>

      {/* User Account Details */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <User className="w-4 h-4 text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account details</h3>
            <p className="text-xs text-slate-500">Current authenticated user session</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-400 text-[11px] block">Full name</span>
            <p className="font-medium text-slate-900 mt-0.5">{user?.name}</p>
          </div>
          <div>
            <span className="text-slate-400 text-[11px] block">Email address</span>
            <p className="font-medium text-slate-900 mt-0.5">{user?.email}</p>
          </div>
          <div>
            <span className="text-slate-400 text-[11px] block">Assigned role</span>
            <div className="mt-1">
              <RoleBadge role={user?.role || 'caregiver'} />
            </div>
          </div>
          <div>
            <span className="text-slate-400 text-[11px] block">Organization ID</span>
            <p className="font-mono text-slate-600 mt-1">{user?.organizationId}</p>
          </div>
        </div>
      </div>

      {/* Organization & Care Recipient Settings */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <Shield className="w-4 h-4 text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Care circle & recipient profile</h3>
            <p className="text-xs text-slate-500">Non-clinical details for the supported family member</p>
          </div>
        </div>

        <form onSubmit={handleSaveOrganization} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-medium mb-1">
                Recipient name
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">
                Recipient age
              </label>
              <input
                type="number"
                disabled={user?.role !== 'admin'}
                value={recipientAge}
                onChange={(e) => setRecipientAge(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">
              Routine preferences & non-clinical notes
            </label>
            <textarea
              rows={3}
              disabled={user?.role !== 'admin'}
              value={recipientNotes}
              onChange={(e) => setRecipientNotes(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-slate-600 font-medium mb-1">
                Emergency contact name
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-medium mb-1">
                Emergency contact phone
              </label>
              <input
                type="text"
                disabled={user?.role !== 'admin'}
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-slate-400 disabled:opacity-60 tabular-nums"
              />
            </div>
          </div>

          {user?.role === 'admin' && (
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 transition-all flex items-center gap-1.5 shadow-sm shadow-royal-600/20 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save settings'}</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
