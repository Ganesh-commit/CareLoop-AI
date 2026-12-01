import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  Plus,
  Clock,
  User,
  CheckCircle2,
  FileText,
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
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Shift handoffs</h2>
          <p className="text-xs text-slate-500">
            Caregiver shift transitions, non-clinical routine notes, and responsibility handovers
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-royal-600 hover:bg-royal-700 text-white transition-all flex items-center gap-1.5 shadow-sm shadow-royal-600/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Record shift handoff</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 py-1 rounded text-xs transition-colors tabular-nums ${
              statusFilter === 'all' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All shifts ({handoffs.length})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-2.5 py-1 rounded text-xs transition-colors tabular-nums ${
              statusFilter === 'pending' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Needs review ({handoffs.filter((h) => h.status === 'pending_acknowledgement').length})
          </button>
          <button
            onClick={() => setStatusFilter('acknowledged')}
            className={`px-2.5 py-1 rounded text-xs transition-colors tabular-nums ${
              statusFilter === 'acknowledged' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Acknowledged ({handoffs.filter((h) => h.status === 'acknowledged').length})
          </button>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          Showing {filteredHandoffs.length} shift reports
        </div>
      </div>

      {/* Handoff Cards */}
      <div className="space-y-3">
        {filteredHandoffs.map((handoff) => {
          const isPending = handoff.status === 'pending_acknowledgement';
          const canAcknowledge =
            isPending &&
            (user?.id === handoff.toCaregiverId || user?.role === 'coordinator' || user?.role === 'admin');

          return (
            <div
              key={handoff.id}
              className={`bg-white rounded-xl border p-4 transition-all ${
                isPending ? 'border-amber-300 ring-1 ring-amber-100' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isPending ? 'bg-amber-50 text-amber-700' : 'bg-royal-50 text-royal-700'
                    }`}
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {handoff.fromCaregiverName} → {handoff.toCaregiverName}
                    </h3>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Shift window: {new Date(handoff.shiftStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                      {new Date(handoff.shiftEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on{' '}
                      {new Date(handoff.shiftStart).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                      isPending
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-royal-50 text-royal-800 border-royal-200'
                    }`}
                  >
                    {isPending ? 'Awaiting sign-off' : 'Acknowledged'}
                  </span>

                  {canAcknowledge && (
                    <button
                      onClick={() => setAcknowledgingHandoff(handoff)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 shadow-sm shadow-royal-600/20 transition-all"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="mt-2.5 text-xs">
                <p className="font-medium text-slate-900">{handoff.summary}</p>
              </div>

              {/* Non-clinical observations */}
              <div className="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-600 font-medium text-[11px]">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Non-clinical observations (mood, fluid intake, mobility)</span>
                </div>
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {handoff.observations}
                </p>
              </div>

              {/* Transferred tasks */}
              {handoff.outstandingTasks && handoff.outstandingTasks.length > 0 && (
                <div className="mt-2.5 text-xs">
                  <span className="text-slate-500 text-[11px] block mb-1">
                    Outstanding tasks transferred:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {handoff.outstandingTasks.map((taskTitle, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {taskTitle}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Acknowledgement footer */}
              {handoff.status === 'acknowledged' && handoff.acknowledgedAt && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                  <span>
                    Reviewed & acknowledged by <strong className="text-slate-700">{handoff.toCaregiverName}</strong> on{' '}
                    {new Date(handoff.acknowledgedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  {handoff.acknowledgementNotes && (
                    <span className="text-slate-600 italic">Note: "{handoff.acknowledgementNotes}"</span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredHandoffs.length === 0 && (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400 text-xs">
            No shift handoffs recorded yet.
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
