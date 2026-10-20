import React, { useState, useEffect } from 'react';
import {
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
  Search,
  Sparkles,
} from 'lucide-react';
import { Task, TaskCategory, TaskPriority, TaskStatus, TeamMemberWithWorkload } from '../types';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const TasksPage: React.FC<{ searchTerm: string }> = ({ searchTerm }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberWithWorkload[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [caregiverFilter, setCaregiverFilter] = useState<string>('all');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const [tasksRes, teamRes]: any = await Promise.all([
        api.get('/tasks'),
        api.get('/team'),
      ]);

      if (tasksRes.data) setTasks(tasksRes.data);
      if (teamRes.data?.members) setTeamMembers(teamRes.data.members);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleSaveTask = async (taskData: any) => {
    if (editingTask) {
      await api.put(`/tasks/${editingTask.id}`, taskData);
    } else {
      await api.post('/tasks', taskData);
    }
    fetchTasks();
  };

  const handleDeleteTask = async () => {
    if (!deletingTaskId) return;
    try {
      await api.delete(`/tasks/${deletingTaskId}`);
      setDeletingTaskId(null);
      fetchTasks();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  // Filter logic
  const now = new Date();
  const filtered = tasks.filter((t) => {
    // Search
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match = t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Status Filter Tabs
    if (statusFilter === 'pending') {
      if (t.status !== 'pending' && t.status !== 'in_progress') return false;
    } else if (statusFilter === 'completed') {
      if (t.status !== 'completed') return false;
    } else if (statusFilter === 'overdue') {
      if ((t.status !== 'pending' && t.status !== 'in_progress') || new Date(t.dueTime) >= now) return false;
    } else if (statusFilter === 'unassigned') {
      if (t.assignedCaregiverId) return false;
    }

    // Category
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;

    // Priority
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

    // Caregiver
    if (caregiverFilter !== 'all') {
      if (caregiverFilter === 'unassigned') {
        if (t.assignedCaregiverId) return false;
      } else if (t.assignedCaregiverId !== caregiverFilter) {
        return false;
      }
    }

    return true;
  });

  const canDelete = user?.role === 'admin' || user?.role === 'coordinator';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Care Tasks</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage everyday non-clinical responsibilities, assignments, and due dates.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-sm font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Task</span>
        </button>
      </div>

      {/* Filter Tabs Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All Tasks', count: tasks.length },
              { id: 'pending', label: 'Active', count: tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length },
              { id: 'completed', label: 'Completed', count: tasks.filter((t) => t.status === 'completed').length },
              { id: 'overdue', label: 'Overdue', count: tasks.filter((t) => (t.status === 'pending' || t.status === 'in_progress') && new Date(t.dueTime) < now).length },
              { id: 'unassigned', label: 'Unassigned', count: tasks.filter((t) => !t.assignedCaregiverId).length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Showing <strong>{filtered.length}</strong> of {tasks.length} tasks
          </div>
        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="all">All Categories</option>
              <option value="medication">Medication Logistics</option>
              <option value="nutrition">Nutrition & Meals</option>
              <option value="mobility">Mobility & Exercise</option>
              <option value="household">Household Safety</option>
              <option value="transportation">Transportation</option>
              <option value="hygiene">Hygiene & Routine</option>
              <option value="social">Social & Cognitive</option>
              <option value="administrative">Coordination</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Assigned Caregiver
            </label>
            <select
              value={caregiverFilter}
              onChange={(e) => setCaregiverFilter(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            >
              <option value="all">All Caregivers</option>
              <option value="unassigned">(Unassigned Only)</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Task List Cards */}
      <div className="space-y-3">
        {filtered.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStatusChange={handleStatusChange}
            onEdit={(t) => {
              setEditingTask(t);
              setIsModalOpen(true);
            }}
            onDelete={(id) => setDeletingTaskId(id)}
            canDelete={canDelete}
          />
        ))}

        {filtered.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No tasks found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no tasks matching your selected filters or search keyword.
            </p>
            <button
              onClick={() => {
                setStatusFilter('all');
                setCategoryFilter('all');
                setPriorityFilter('all');
                setCaregiverFilter('all');
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 border border-brand-200"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Task Modal (Create / Edit) */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        teamMembers={teamMembers}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingTaskId)}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={handleDeleteTask}
        title="Delete Care Task"
        message="Are you sure you want to permanently delete this task? This action will be recorded in the audit log."
        confirmLabel="Delete Task"
        variant="danger"
      />
    </div>
  );
};
