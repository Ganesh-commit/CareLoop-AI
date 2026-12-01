import React from 'react';
import { TaskPriority, TaskStatus, TaskCategory, UserRole } from '../../types';
import {
  Pill,
  Apple,
  Footprints,
  Home,
  Car,
  Sparkles,
  MessageSquare,
  ClipboardList,
} from 'lucide-react';

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const styles: Record<TaskPriority, string> = {
    urgent: 'bg-rose-50 text-rose-700 border-rose-200/80 font-medium',
    high: 'bg-amber-50 text-amber-700 border-amber-200/80 font-medium',
    medium: 'bg-slate-100 text-slate-700 border-slate-200/80',
    low: 'bg-slate-50 text-slate-600 border-slate-200/60',
  };

  const labels: Record<TaskPriority, string> = {
    urgent: 'Urgent',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] border ${styles[priority]}`}>
      {labels[priority]}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TaskStatus }> = ({ status }) => {
  const styles: Record<TaskStatus, { bg: string; dot: string; label: string }> = {
    pending: { bg: 'bg-slate-50 text-slate-700 border-slate-200', dot: 'bg-slate-400', label: 'Pending' },
    in_progress: { bg: 'bg-sky-50 text-sky-700 border-sky-200/80', dot: 'bg-sky-500', label: 'In Progress' },
    completed: { bg: 'bg-royal-50 text-royal-700 border-royal-200/80', dot: 'bg-royal-600', label: 'Completed' },
    cancelled: { bg: 'bg-slate-50 text-slate-500 border-slate-200/60', dot: 'bg-slate-300', label: 'Cancelled' },
  };

  const item = styles[status] || styles.pending;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border ${item.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
      {item.label}
    </span>
  );
};

export const CategoryBadge: React.FC<{ category: TaskCategory }> = ({ category }) => {
  const categoryConfig: Record<TaskCategory, { label: string; icon: React.ElementType }> = {
    medication: { label: 'Medication', icon: Pill },
    nutrition: { label: 'Nutrition', icon: Apple },
    mobility: { label: 'Mobility', icon: Footprints },
    household: { label: 'Household', icon: Home },
    transportation: { label: 'Transport', icon: Car },
    hygiene: { label: 'Hygiene', icon: Sparkles },
    social: { label: 'Social', icon: MessageSquare },
    administrative: { label: 'Admin', icon: ClipboardList },
  };

  const config = categoryConfig[category] || { label: category, icon: ClipboardList };
  const Icon = config.icon;

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
      <Icon className="w-3 h-3 text-slate-500" />
      <span>{config.label}</span>
    </span>
  );
};

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
  const styles: Record<UserRole, string> = {
    admin: 'bg-slate-100 text-slate-800 border-slate-300 font-medium',
    coordinator: 'bg-royal-50 text-royal-800 border-royal-200 font-medium',
    caregiver: 'bg-indigo-50 text-indigo-800 border-indigo-200 font-medium',
  };

  const labels: Record<UserRole, string> = {
    admin: 'Org Admin',
    coordinator: 'Coordinator',
    caregiver: 'Caregiver',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] border ${styles[role]}`}>
      {labels[role]}
    </span>
  );
};
