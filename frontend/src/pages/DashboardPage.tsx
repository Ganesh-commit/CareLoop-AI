import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Users,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ArrowRightLeft,
  Plus,
} from 'lucide-react';
import { StatCard } from '../components/common/StatCard';
import { TaskCard } from '../components/tasks/TaskCard';
import { ProposalCard } from '../components/ai/ProposalCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { AcknowledgeModal } from '../components/handoffs/AcknowledgeModal';
import { Task, Appointment, Handoff, TeamMemberWithWorkload, AIProposal, DailySummaryData } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { NavPage } from '../components/layout/Sidebar';

export const DashboardPage: React.FC<{ onNavigate: (page: NavPage) => void; searchTerm: string }> = ({
  onNavigate,
  searchTerm,
}) => {
  const { user, organization } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [handoffs, setHandoffs] = useState<Handoff[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberWithWorkload[]>([]);
  const [proposals, setProposals] = useState<AIProposal[]>([]);
  const [dailySummary, setDailySummary] = useState<DailySummaryData | null>(null);
  const [conflicts, setConflicts] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [acknowledgingHandoff, setAcknowledgingHandoff] = useState<Handoff | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [tasksRes, aptsRes, hdfsRes, teamRes, propsRes, sumRes]: any = await Promise.all([
        api.get('/tasks'),
        api.get('/appointments'),
        api.get('/handoffs'),
        api.get('/team'),
        api.get('/ai/proposals'),
        api.get('/ai/summary'),
      ]);

      if (tasksRes.data) setTasks(tasksRes.data);
      if (aptsRes.data) {
        setAppointments(aptsRes.data);
        if (aptsRes.conflicts) setConflicts(aptsRes.conflicts);
      }
      if (hdfsRes.data) setHandoffs(hdfsRes.data);
      if (teamRes.data?.members) setTeamMembers(teamRes.data.members);
      if (propsRes.data) setProposals(propsRes.data);
      if (sumRes.data) setDailySummary(sumRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (taskId: string, newStatus: any) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchData();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleCreateTask = async (taskData: any) => {
    await api.post('/tasks', taskData);
    fetchData();
  };

  const handleReviewProposal = async (proposalId: string, action: 'approve' | 'reject') => {
    await api.post(`/ai/proposals/${proposalId}/review`, { action });
    fetchData();
  };

  const handleAcknowledgeHandoff = async (handoffId: string, notes?: string) => {
    await api.post(`/handoffs/${handoffId}/acknowledge`, { acknowledgementNotes: notes });
    fetchData();
  };

  // Calculations
  const now = new Date();
  const completedToday = tasks.filter((t) => t.status === 'completed');
  const pendingTasks = tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress');
  const overdueTasks = pendingTasks.filter((t) => new Date(t.dueTime) < now);
  const unassignedTasks = pendingTasks.filter((t) => !t.assignedCaregiverId);
  const latestHandoff = handoffs[0];

  // Filter tasks with search
  const filteredTasks = tasks.filter((t) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Welcome & Quick Action Header */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 rounded-2xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-emerald-200 border border-white/20">
            Care Circle Coordination Dashboard
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-2 tracking-tight">
            Welcome back, {user?.name.split(' ')[0]}
          </h2>
          <p className="text-sm text-emerald-100/90 mt-1">
            Caring for <strong>{organization?.recipientName}</strong> &bull; Non-clinical daily caregiving plan is currently active.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('ai')}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-emerald-900 hover:bg-emerald-50 transition-all shadow-md flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-700" />
            <span>AI Assistant</span>
          </button>
          <button
            onClick={() => setIsTaskModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md border border-emerald-400/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Coverage & Conflict Alerts */}
      {conflicts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-rose-900">Scheduling Conflict Detected!</h4>
            <p className="mt-0.5">{conflicts[0].message}</p>
          </div>
        </div>
      )}

      {unassignedTasks.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-amber-950">Coverage Warning: {unassignedTasks.length} Unassigned Task(s)</h4>
              <p className="mt-0.5 text-amber-800">
                "{unassignedTasks[0].title}" requires an assigned caregiver to ensure timely completion.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('tasks')}
            className="text-xs font-bold text-amber-900 hover:underline flex items-center gap-1 flex-shrink-0"
          >
            Assign Now <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pending Action Proposals */}
      {proposals.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Pending AI Action Proposals awaiting your confirmation ({proposals.length})
            </h3>
          </div>
          {proposals.map((prop) => (
            <ProposalCard key={prop.id} proposal={prop} onReview={handleReviewProposal} />
          ))}
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Active Tasks"
          value={pendingTasks.length}
          subtitle={`${completedToday.length} completed today`}
          icon={CheckCircle2}
          variant="emerald"
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="Overdue Tasks"
          value={overdueTasks.length}
          subtitle={overdueTasks.length > 0 ? 'Requires attention' : 'All on schedule'}
          icon={AlertTriangle}
          variant={overdueTasks.length > 0 ? 'rose' : 'slate'}
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="Upcoming Appointments"
          value={appointments.length}
          subtitle="Next 7 days scheduled"
          icon={Calendar}
          variant="blue"
          onClick={() => onNavigate('schedule')}
        />
        <StatCard
          title="Care Team Coverage"
          value={`${teamMembers.length} Active`}
          subtitle={unassignedTasks.length > 0 ? `${unassignedTasks.length} unassigned task` : 'Full coverage'}
          icon={Users}
          variant={unassignedTasks.length > 0 ? 'amber' : 'emerald'}
          onClick={() => onNavigate('team')}
        />
      </div>

      {/* AI Daily Briefing Banner Card */}
      {dailySummary && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Today's Daily AI Briefing</h3>
                <p className="text-xs text-slate-500">{dailySummary.date}</p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('summary')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              Full Briefing <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {dailySummary.executiveBrief}
          </p>

          {dailySummary.aiRecommendations?.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 space-y-1.5">
              <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">
                Top AI Recommendations:
              </span>
              {dailySummary.aiRecommendations.slice(0, 2).map((rec, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <span className="text-brand-600 font-bold">&bull;</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2-Column Split: Priority Tasks vs Schedule & Handoffs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Priority Tasks */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Today's Priority Care Tasks</h3>
              <p className="text-xs text-slate-500">Urgent and scheduled responsibilities</p>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              View all ({tasks.length}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {filteredTasks.slice(0, 4).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
              />
            ))}

            {filteredTasks.length === 0 && (
              <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400 text-sm">
                No tasks match your search or filter criteria.
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Upcoming Schedule & Latest Handoff */}
        <div className="space-y-6">
          {/* Upcoming Schedule Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" /> Upcoming Appointments
              </h3>
              <button
                onClick={() => onNavigate('schedule')}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                Calendar
              </button>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {appointments.slice(0, 3).map((apt) => (
                <div key={apt.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-xs font-bold text-slate-900">{apt.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{apt.location}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {new Date(apt.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                      {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span>Escort: {apt.assignedCaregiverName || 'Unassigned'}</span>
                  </div>
                </div>
              ))}

              {appointments.length === 0 && (
                <div className="py-6 text-center text-xs text-slate-400">
                  No upcoming appointments.
                </div>
              )}
            </div>
          </div>

          {/* Latest Shift Handoff Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-teal-600" /> Latest Shift Handoff
              </h3>
              <button
                onClick={() => onNavigate('handoffs')}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                All Handoffs
              </button>
            </div>

            {latestHandoff ? (
              <div className="mt-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    {latestHandoff.fromCaregiverName} ➔ {latestHandoff.toCaregiverName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      latestHandoff.status === 'acknowledged'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                    }`}
                  >
                    {latestHandoff.status === 'acknowledged' ? 'Acknowledged' : 'Pending Review'}
                  </span>
                </div>
                <p className="text-slate-600 line-clamp-2 italic">"{latestHandoff.observations}"</p>

                {latestHandoff.status === 'pending_acknowledgement' && (
                  <button
                    onClick={() => setAcknowledgingHandoff(latestHandoff)}
                    className="w-full mt-2 py-1.5 rounded-lg text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                  >
                    Review & Acknowledge
                  </button>
                )}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                No shift handoffs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateTask}
        teamMembers={teamMembers}
      />

      {/* Handoff Acknowledge Modal */}
      <AcknowledgeModal
        isOpen={Boolean(acknowledgingHandoff)}
        onClose={() => setAcknowledgingHandoff(null)}
        onAcknowledge={handleAcknowledgeHandoff}
        handoff={acknowledgingHandoff}
      />
    </div>
  );
};
