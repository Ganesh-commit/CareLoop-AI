import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Users,
  ArrowRight,
  ShieldAlert,
  ArrowRightLeft,
  Plus,
  Bot,
  FileText,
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
    <div className="space-y-6">
      {/* Top Header: Quiet, Purposeful Command Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 font-medium">
            <span className="font-semibold text-slate-800">{organization?.name || 'Care Circle'}</span>
            <span>•</span>
            <span>Recipient: <strong className="text-slate-950 font-bold">{organization?.recipientName}</strong> (79)</span>
            <span>•</span>
            <span className="text-[10px] text-royal-700 font-bold bg-royal-50 border border-royal-200 px-1.5 py-0.2 rounded font-mono">
              {user?.role === 'admin' ? 'Family Admin View' : user?.role === 'coordinator' ? 'Coordinator View' : 'Caregiver View'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
            {user?.role === 'admin'
              ? "Eleanor's daily care & well-being overview"
              : user?.role === 'caregiver'
              ? 'My care tasks & shift checklist'
              : 'Care coordination command center'}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {user?.role === 'admin'
              ? 'Real-time peace of mind, routine logs, and direct care circle updates'
              : user?.role === 'caregiver'
              ? 'Active responsibilities, non-clinical routine tracking, and shift handoffs'
              : 'Non-clinical logistics, transport escorts, and caregiver shift coverage'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('ai')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-250 transition-colors flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4 text-royal-600" />
            <span>AI Assistant</span>
          </button>
          <button
            onClick={() => setIsTaskModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-md shadow-slate-900/15"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Conflicts and Warnings */}
      {conflicts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-800 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold text-rose-900">Scheduling conflict detected: </span>
            <span>{conflicts[0].message}</span>
          </div>
          <button
            onClick={() => onNavigate('schedule')}
            className="text-xs font-medium text-rose-900 hover:underline flex-shrink-0"
          >
            View schedule
          </button>
        </div>
      )}

      {unassignedTasks.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>{unassignedTasks.length} unassigned task:</strong> "{unassignedTasks[0].title}" needs a caregiver assignment.
            </span>
          </div>
          <button
            onClick={() => onNavigate('tasks')}
            className="text-xs font-medium text-amber-900 hover:underline flex items-center gap-1 flex-shrink-0"
          >
            <span>Assign</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Pending AI Action Proposals */}
      {proposals.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              Pending action proposals ({proposals.length})
            </span>
            <span className="text-slate-400">Explicit confirmation required</span>
          </div>
          {proposals.map((prop) => (
            <ProposalCard key={prop.id} proposal={prop} onReview={handleReviewProposal} />
          ))}
        </div>
      )}

      {/* 4 Stat Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active tasks"
          value={pendingTasks.length}
          subtitle={`${completedToday.length} completed today`}
          icon={CheckCircle2}
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="Overdue tasks"
          value={overdueTasks.length}
          subtitle={overdueTasks.length > 0 ? 'Requires attention' : 'All on schedule'}
          change={overdueTasks.length > 0 ? `${overdueTasks.length} pending` : undefined}
          changeType={overdueTasks.length > 0 ? 'negative' : 'neutral'}
          icon={AlertTriangle}
          onClick={() => onNavigate('tasks')}
        />
        <StatCard
          title="Upcoming appointments"
          value={appointments.length}
          subtitle="Next 7 days scheduled"
          icon={Calendar}
          onClick={() => onNavigate('schedule')}
        />
        <StatCard
          title="Care team coverage"
          value={`${teamMembers.length} active`}
          subtitle={unassignedTasks.length > 0 ? `${unassignedTasks.length} unassigned` : 'Full roster coverage'}
          changeType="positive"
          icon={Users}
          onClick={() => onNavigate('team')}
        />
      </div>

      {/* Executive Daily Briefing */}
      {dailySummary && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-royal-600" />
              <h3 className="text-sm font-bold text-slate-900">Today's Executive Care Briefing</h3>
              <span className="text-xs text-slate-500 font-mono">({dailySummary.date})</span>
            </div>
            <button
              onClick={() => onNavigate('summary')}
              className="text-xs font-bold text-royal-700 hover:text-royal-900 flex items-center gap-1"
            >
              <span>Full Summary</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
            {dailySummary.executiveBrief}
          </p>

          {dailySummary.aiRecommendations?.length > 0 && (
            <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1.5">
              <span className="font-bold text-slate-600 block text-[11px] uppercase tracking-wider">
                Recommended circle actions:
              </span>
              {dailySummary.aiRecommendations.slice(0, 2).map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-royal-600 font-bold">•</span>
                  <span className="text-slate-800">{rec}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2-Column Split: Priority Tasks vs Schedule & Handoffs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Priority Tasks */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {user?.role === 'caregiver' ? 'My Assigned Floor Tasks' : "Today's Priority Care Tasks"}
              </h3>
              <p className="text-xs text-slate-500">
                {user?.role === 'caregiver' ? 'Tasks assigned to your current shift' : 'Urgent and scheduled responsibilities'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs font-bold text-royal-700 hover:text-royal-900 flex items-center gap-1"
            >
              <span>All Tasks ({tasks.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2.5">
            {filteredTasks.slice(0, 4).map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
              />
            ))}

            {filteredTasks.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs shadow-xs">
                No tasks match your search or filter criteria.
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Upcoming Schedule & Latest Handoff */}
        <div className="space-y-6">
          {/* Upcoming Schedule Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-royal-600" />
                <span>Upcoming Appointments</span>
              </h3>
              <button
                onClick={() => onNavigate('schedule')}
                className="text-xs text-royal-700 hover:text-royal-900 font-bold"
              >
                Calendar
              </button>
            </div>

            <div className="mt-2.5 divide-y divide-slate-100">
              {appointments.slice(0, 3).map((apt) => (
                <div key={apt.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <p className="font-bold text-slate-900">{apt.title}</p>
                  <p className="text-slate-500 mt-0.5">{apt.location}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span className="font-medium text-slate-700">
                      {new Date(apt.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                      {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="font-semibold text-slate-700">{apt.assignedCaregiverName || 'Unassigned'}</span>
                  </div>
                </div>
              ))}

              {appointments.length === 0 && (
                <div className="py-4 text-center text-xs text-slate-400">
                  No upcoming appointments.
                </div>
              )}
            </div>
          </div>

          {/* Latest Shift Handoff Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-royal-600" />
                <span>Latest Shift Handoff</span>
              </h3>
              <button
                onClick={() => onNavigate('handoffs')}
                className="text-xs text-royal-700 hover:text-royal-900 font-bold"
              >
                All Handoffs
              </button>
            </div>

            {latestHandoff ? (
              <div className="mt-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {latestHandoff.fromCaregiverName} → {latestHandoff.toCaregiverName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      latestHandoff.status === 'acknowledged'
                        ? 'bg-royal-50 text-royal-700 border-royal-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {latestHandoff.status === 'acknowledged' ? 'Acknowledged' : 'Needs review'}
                  </span>
                </div>
                <p className="text-slate-600 line-clamp-2 italic">"{latestHandoff.observations}"</p>

                {latestHandoff.status === 'pending_acknowledgement' && (
                  <button
                    onClick={() => setAcknowledgingHandoff(latestHandoff)}
                    className="w-full mt-2 py-2 rounded-xl text-xs font-bold text-royal-700 bg-royal-50 hover:bg-royal-100 border border-royal-200 transition-colors shadow-xs"
                  >
                    Review & Acknowledge
                  </button>
                )}
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-slate-400">
                No shift handoffs recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleCreateTask}
        teamMembers={teamMembers}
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
