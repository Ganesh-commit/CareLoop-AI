import React from 'react';
import { TaskPriority, TaskStatus, TaskCategory, UserRole } from '../../types';

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const styles: Record<TaskPriority, string> = {
    urgent: 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse font-semibold',
    high: 'bg-amber-100 text-amber-800 border-amber-200 font-semibold',
    medium: 'bg-blue-50 text-blue-700 border-blue-200',
    low: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const labels: Record<TaskPriority, string> = {
    urgent: 'Urgent',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[priority]}`}>
      {labels[priority]}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  const styles: Record<TaskStatus, { bg: string; dot: string; label: string }> = {
    pending: { bg: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500', label: 'Pending' },
    in_progress: { bg: 'bg-sky-50 text-sky-800 border-sky-200', dot: 'bg-sky-500', label: 'In Progress' },
    completed: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', label: 'Completed' },
    cancelled: { bg: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400', label: 'Cancelled' },
  };

  const item = styles[status] || styles.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${item.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
      {item.label}
    </span>
  );
};

export const CategoryBadge: React.FC<{ category: TaskCategory }> = ({ category }) => {
  const labels: Record<TaskCategory, string> = {
    medication: '💊 Medication',
    nutrition: '🥗 Nutrition',
    mobility: '🚶 Mobility',
    household: '🏡 Household',
    transportation: '🚗 Transport',
    hygiene: '🧼 Hygiene',
    social: '💬 Social',
    administrative: '📋 Admin',
  };

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80">
      {labels[category] || category}
    </span>
  );
};

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
  const styles: Record<UserRole, string> = {
    admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    coordinator: 'bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold',
    caregiver: 'bg-teal-50 text-teal-800 border-teal-200',
  };

  const labels: Record<UserRole, string> = {
    admin: 'Org Admin',
    coordinator: 'Care Coordinator',
    caregiver: 'Caregiver',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[role]}`}>
      {labels[role]}
    </span>
  );
};
