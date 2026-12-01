import React, { useState, useEffect } from 'react';
import {
  History,
  CheckCircle,
  Calendar,
  ArrowRightLeft,
  Bot,
  Shield,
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
        return <CheckCircle className="w-3.5 h-3.5 text-royal-600" />;
      case 'appointment':
        return <Calendar className="w-3.5 h-3.5 text-blue-600" />;
      case 'handoff':
        return <ArrowRightLeft className="w-3.5 h-3.5 text-teal-600" />;
      case 'ai_proposal':
        return <Bot className="w-3.5 h-3.5 text-slate-700" />;
      default:
        return <Shield className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Activity history & audit trail</h2>
        <p className="text-xs text-slate-500">
          Append-only event stream recording task updates, shift handoffs, and care circle events
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
          {[
            { id: 'all', label: 'All activity' },
            { id: 'task', label: 'Tasks' },
            { id: 'appointment', label: 'Appointments' },
            { id: 'handoff', label: 'Handoffs' },
            { id: 'ai_proposal', label: 'AI proposals' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setEntityFilter(tab.id)}
              className={`px-2.5 py-1 rounded text-xs transition-colors ${
                entityFilter === tab.id ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          Showing {filteredLogs.length} audit records
        </div>
      </div>

      {/* Activity Log List */}
      <div className="bg-white rounded-xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {filteredLogs.map((log) => (
          <div key={log.id} className="p-3.5 text-xs hover:bg-slate-50 transition-colors flex items-start gap-3">
            <div className="p-1 rounded bg-slate-100 flex-shrink-0 mt-0.5">
              {getEntityIcon(log.entityType)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-slate-900">{log.summary}</span>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                  {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                <span>By: <strong className="text-slate-700">{log.userName}</strong></span>
                <span>•</span>
                <span className="capitalize">{log.action.replace('_', ' ')}</span>
                <span>•</span>
                <span className="font-mono text-slate-400 uppercase text-[10px]">{log.entityType}</span>
              </div>
            </div>
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-400">
            No activity records found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
};
