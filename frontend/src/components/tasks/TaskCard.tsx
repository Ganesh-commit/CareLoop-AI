import React from 'react';
import {
  Clock,
  User,
  CheckCircle2,
  Circle,
  AlertCircle,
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
      className={`bg-white rounded-xl border p-4 transition-all ${isCompleted
          ? 'border-slate-200/60 bg-slate-50/50'
          : isOverdue
            ? 'border-rose-300/80 bg-rose-50/10'
            : 'border-slate-200 hover:border-slate-300'
        }`}
    >
      <div className="flex items-start gap-3">
        {/* Status Checkbox */}
        <button
          onClick={() => onStatusChange(task.id, isCompleted ? 'pending' : 'completed')}
          className={`mt-0.5 p-0.5 rounded transition-colors ${isCompleted
              ? 'text-royal-600 hover:text-royal-700'
              : 'text-slate-400 hover:text-royal-600'
            }`}
          title={isCompleted ? 'Mark as pending' : 'Mark as complete'}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 fill-royal-50" />
          ) : (
            <Circle className="w-5 h-5 stroke-[1.5]" />
          )}
        </button>

        {/* Task Details */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <CategoryBadge category={task.category} />
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            {isOverdue && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                <AlertCircle className="w-3 h-3" /> Overdue
              </span>
            )}
          </div>

          <h3
            className={`text-sm font-medium text-slate-900 leading-snug ${isCompleted ? 'line-through text-slate-400' : ''
              }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {task.completionNotes && (
            <div className="mt-2 text-xs text-slate-700 bg-slate-50 p-2 rounded border border-slate-200/80">
              <span className="font-medium text-slate-900">Note:</span> {task.completionNotes}
            </div>
          )}

          {/* Meta Footer */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className={isOverdue ? 'font-medium text-rose-600' : ''}>
                Due: {new Date(task.dueTime).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                {new Date(task.dueTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {task.estimatedMinutes && (
                <span className="text-slate-400">({task.estimatedMinutes}m)</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {task.assignedCaregiverName ? (
                <div className="flex items-center gap-1.5 text-slate-700">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-medium">{task.assignedCaregiverName}</span>
                </div>
              ) : (
                <span className="text-amber-700 font-medium">Unassigned</span>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                {onEdit && (
                  <button
                    onClick={() => onEdit(task)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors"
                    title="Edit task"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                )}
                {canDelete && onDelete && (
                  <button
                    onClick={() => onDelete(task.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
