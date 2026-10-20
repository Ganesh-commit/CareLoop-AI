import React, { useState, useEffect } from 'react';
import {
  History,
  CheckCircle,
  Clock,
  User,
  Tag,
  ArrowRightLeft,
  Calendar,
  Sparkles,
  Shield,
  Layers,
} from 'lucide-react';
import { AuditLog } from '../types';
import { api } from '../services/api';

export const ActivityHistoryPage: React.FC<{ searchTerm: string }> = ({ searchTerm }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAudit = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get('/audit?limit=100');
      if (res.data) {
        setLogs(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  const filteredLogs = logs.filter((l) => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match =
        l.summary.toLowerCase().includes(q) ||
        l.userName.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (entityFilter !== 'all' && l.entityType !== entityFilter) return false;
    return true;
  });

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'task':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'appointment':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      case 'handoff':
        return <ArrowRightLeft className="w-4 h-4 text-teal-600" />;
      case 'ai_proposal':
        return <Sparkles className="w-4 h-4 text-purple-600" />;
      default:
        return <Shield className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Activity History & Audit Trail</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Immutable event log tracking task updates, shift handoffs, AI proposals, and care circle changes.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'all', label: 'All Activity' },
            { id: 'task', label: 'Tasks' },
            { id: 'appointment', label: 'Appointments' },
            { id: 'handoff', label: 'Handoffs' },
            { id: 'ai_proposal', label: 'AI Proposals' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setEntityFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                entityFilter === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong>{filteredLogs.length}</strong> events
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 divide-y divide-slate-100">
        {filteredLogs.map((log) => (
          <div key={log.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-slate-100 flex-shrink-0 mt-0.5">
              {getEntityIcon(log.entityType)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">{log.userName}</span>
                <span className="text-[11px] text-slate-400">
                  {new Date(log.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-snug">{log.summary}</p>

              <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                <span className="uppercase font-semibold px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                  {log.action}
                </span>
                <span>Entity: {log.entityType} ({log.entityId})</span>
              </div>
            </div>
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="py-12 text-center text-xs text-slate-400">
            No audit log entries matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};
