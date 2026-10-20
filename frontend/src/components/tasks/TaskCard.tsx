import React from 'react';
import {
  Clock,
  User,
  CheckCircle2,
  Circle,
  AlertTriangle,
  MoreVertical,
  Trash2,
  Edit,
} from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { PriorityBadge, StatusBadge, CategoryBadge } from '../common/Badge';

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  canDelete?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  canDelete = false,
}) => {
  const isCompleted = task.status === 'completed';
  const isOverdue = !isCompleted && new Date(task.dueTime) < new Date();

  return (
    <div
      className={`bg-white rounded-xl border p-4 sm:p-5 shadow-sm transition-all hover:shadow-md ${
        isCompleted
          ? 'border-slate-200/80 bg-slate-50/50'
          : isOverdue
          ? 'border-rose-300 ring-1 ring-rose-200'
          : 'border-slate-200 hover:border-brand-300'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Status Checkbox Button */}
        <button
          onClick={() => onStatusChange(task.id, isCompleted ? 'pending' : 'completed')}
          className={`mt-0.5 p-1 rounded-lg transition-colors ${
            isCompleted
              ? 'text-emerald-600 hover:text-emerald-700 bg-emerald-50'
              : 'text-slate-400 hover:text-brand-600 hover:bg-brand-50'
          }`}
          title={isCompleted ? 'Mark as pending' : 'Mark as complete'}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 fill-emerald-100" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        {/* Task Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <CategoryBadge category={task.category} />
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {isOverdue && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 animate-pulse">
                <AlertTriangle className="w-3 h-3" /> Overdue
              </span>
            )}
          </div>

          <h3
            className={`text-sm sm:text-base font-bold text-slate-900 leading-snug ${
              isCompleted ? 'line-through text-slate-400' : ''
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Completion Note */}
          {task.completionNotes && (
            <div className="mt-2 text-xs text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
              <strong>Note:</strong> {task.completionNotes}
            </div>
          )}

          {/* Meta footer: Due Date and Caregiver */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className={isOverdue ? 'font-bold text-rose-600' : ''}>
                Due: {new Date(task.dueTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                {new Date(task.dueTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {task.assignedCaregiverName ? (
                <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                  {task.assignedCaregiverName}
                </span>
              ) : (
                <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  Unassigned
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions Menu */}
        {(onEdit || (onDelete && canDelete)) && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Edit task"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            {onDelete && canDelete && (
              <button
                onClick={() => onDelete(task.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
