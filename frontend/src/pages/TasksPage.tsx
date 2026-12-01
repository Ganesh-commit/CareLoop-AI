import React, { useState, useEffect } from 'react';
import {
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Search,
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
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match = t.title.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (statusFilter === 'pending') {
      if (t.status !== 'pending' && t.status !== 'in_progress') return false;
    } else if (statusFilter === 'completed') {
      if (t.status !== 'completed') return false;
    } else if (statusFilter === 'overdue') {
      if ((t.status !== 'pending' && t.status !== 'in_progress') || new Date(t.dueTime) >= now) return false;
    } else if (statusFilter === 'unassigned') {
      if (t.assignedCaregiverId) return false;
    }

    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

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
    <div className="space-y-5">
      {/* Top Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Care tasks</h2>
          <p className="text-xs text-slate-500">
            Non-clinical duties, medication pickups, and mobility checklists
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-royal-600 hover:bg-royal-700 text-white transition-all flex items-center gap-1.5 shadow-sm shadow-royal-600/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add task</span>
        </button>
      </div>

      {/* Filter Tabs Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: 'All tasks', count: tasks.length },
              { id: 'pending', label: 'Active', count: tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length },
              { id: 'completed', label: 'Completed', count: tasks.filter((t) => t.status === 'completed').length },
              { id: 'overdue', label: 'Overdue', count: tasks.filter((t) => (t.status === 'pending' || t.status === 'in_progress') && new Date(t.dueTime) < now).length },
              { id: 'unassigned', label: 'Unassigned', count: tasks.filter((t) => !t.assignedCaregiverId).length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all tabular-nums ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white font-semibold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label} <span className={statusFilter === tab.id ? 'text-slate-300' : 'text-slate-400'}>({tab.count})</span>
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Showing {filtered.length} of {tasks.length} tasks
          </div>
        </div>

        {/* Dropdown Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 focus:bg-white"
            >
              <option value="all">All categories</option>
              <option value="medication">Medication logistics</option>
              <option value="nutrition">Nutrition & meals</option>
              <option value="mobility">Mobility & exercise</option>
              <option value="household">Household safety</option>
              <option value="transportation">Transportation</option>
              <option value="hygiene">Hygiene & routine</option>
              <option value="social">Social & cognitive</option>
              <option value="administrative">Coordination</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 focus:bg-white"
            >
              <option value="all">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Assigned caregiver
            </label>
            <select
              value={caregiverFilter}
              onChange={(e) => setCaregiverFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 focus:bg-white"
            >
              <option value="all">All caregivers</option>
              <option value="unassigned">(Unassigned only)</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2.5">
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
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400 text-xs">
            No care tasks match the current filter criteria.
          </div>
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        teamMembers={teamMembers}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingTaskId)}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={handleDeleteTask}
        title="Delete care task"
        message="Are you sure you want to remove this task? This event will be logged in the immutable audit trail."
        confirmLabel="Delete task"
        variant="danger"
      />
    </div>
  );
};
