import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  Plus,
  CheckCircle2,
  Clock,
  User,
  AlertCircle,
  FileText,
  Shield,
} from 'lucide-react';
import { Handoff, TeamMemberWithWorkload, Task } from '../types';
import { HandoffModal } from '../components/handoffs/HandoffModal';
import { AcknowledgeModal } from '../components/handoffs/AcknowledgeModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HandoffsPage: React.FC<{ searchTerm: string }> = ({ searchTerm }) => {
  const { user } = useAuth();
  const [handoffs, setHandoffs] = useState<Handoff[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberWithWorkload[]>([]);
  const [activeTasks, setActiveTasks] = useState<Task[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'acknowledged'>('all');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [acknowledgingHandoff, setAcknowledgingHandoff] = useState<Handoff | null>(null);

  const fetchData = async () => {
    try {
      const [hdfsRes, teamRes, tasksRes]: any = await Promise.all([
        api.get('/handoffs'),
        api.get('/team'),
        api.get('/tasks?status=pending'),
      ]);

      if (hdfsRes.data) setHandoffs(hdfsRes.data);
      if (teamRes.data?.members) setTeamMembers(teamRes.data.members);
      if (tasksRes.data) setActiveTasks(tasksRes.data);
    } catch (err) {
      console.error('Failed to fetch handoff data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateHandoff = async (data: any) => {
    await api.post('/handoffs', data);
    fetchData();
  };

  const handleAcknowledgeHandoff = async (handoffId: string, notes?: string) => {
    await api.post(`/handoffs/${handoffId}/acknowledge`, { acknowledgementNotes: notes });
    fetchData();
  };

  const filteredHandoffs = handoffs.filter((h) => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match =
        h.summary.toLowerCase().includes(q) ||
        h.observations.toLowerCase().includes(q) ||
        h.fromCaregiverName.toLowerCase().includes(q) ||
        h.toCaregiverName.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (statusFilter === 'pending' && h.status !== 'pending_acknowledgement') return false;
    if (statusFilter === 'acknowledged' && h.status !== 'acknowledged') return false;

    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Shift Handoffs</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Structured caregiver shift transfers, non-clinical observations, and responsibility handovers.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl text-sm font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Record Shift Handoff</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Shifts ({handoffs.length})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'pending' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending Review ({handoffs.filter((h) => h.status === 'pending_acknowledgement').length})
          </button>
          <button
            onClick={() => setStatusFilter('acknowledged')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === 'acknowledged' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Acknowledged ({handoffs.filter((h) => h.status === 'acknowledged').length})
          </button>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong>{filteredHandoffs.length}</strong> shift reports
        </div>
      </div>

      {/* Handoff Cards */}
      <div className="space-y-4">
        {filteredHandoffs.map((handoff) => {
          const isPending = handoff.status === 'pending_acknowledgement';
          const canAcknowledge =
            isPending &&
            (user?.id === handoff.toCaregiverId || user?.role === 'coordinator' || user?.role === 'admin');

          return (
            <div
              key={handoff.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${
                isPending ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl flex-shrink-0 ${
                      isPending ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {handoff.fromCaregiverName} ➔ {handoff.toCaregiverName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Shift Hours: {new Date(handoff.shiftStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {new Date(handoff.shiftEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on{' '}
                      {new Date(handoff.shiftStart).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isPending
                        ? 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isPending ? '⏳ Awaiting Acknowledgement' : '✅ Shift Acknowledged'}
                  </span>

                  {canAcknowledge && (
                    <button
                      onClick={() => setAcknowledgingHandoff(handoff)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="mt-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shift Summary</h4>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">{handoff.summary}</p>
              </div>

              {/* Non-clinical observations */}
              <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-600" />
                  Non-Clinical Observations (Mood, Appetite, Mobility)
                </h4>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {handoff.observations}
                </p>
              </div>

              {/* Transferred tasks */}
              {handoff.outstandingTasks && handoff.outstandingTasks.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Outstanding Tasks Transferred:
                  </h4>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {handoff.outstandingTasks.map((taskTitle, idx) => (
                      <li
                        key={idx}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-50 text-brand-800 border border-brand-200"
                      >
                        {taskTitle}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Acknowledgement footer */}
              {handoff.status === 'acknowledged' && handoff.acknowledgedAt && (
                <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Reviewed & acknowledged by <strong>{handoff.toCaregiverName}</strong> on{' '}
                    {new Date(handoff.acknowledgedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  {handoff.acknowledgementNotes && (
                    <span className="italic">Note: "{handoff.acknowledgementNotes}"</span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredHandoffs.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No shift handoffs found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Record a shift handoff above to document Eleanor's non-clinical observations and pass tasks to the next caregiver.
            </p>
          </div>
        )}
      </div>

      <HandoffModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateHandoff}
        teamMembers={teamMembers}
        activeTasks={activeTasks}
        currentUserId={user?.id || ''}
      />

      <AcknowledgeModal
        isOpen={Boolean(acknowledgingHandoff)}
        onClose={() => setAcknowledgingHandoff(null)}
        onAcknowledge={handleAcknowledgeHandoff}
        handoff={acknowledgingHandoff}
      />
    </div>
  );
};
