import React, { useState } from 'react';
import { X, ArrowRightLeft, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { TeamMemberWithWorkload, Task } from '../../types';

interface HandoffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  teamMembers: TeamMemberWithWorkload[];
  activeTasks: Task[];
  currentUserId: string;
}

export const HandoffModal: React.FC<HandoffModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  teamMembers,
  activeTasks,
  currentUserId,
}) => {
  const [toCaregiverId, setToCaregiverId] = useState('');
  const [shiftStart, setShiftStart] = useState('07:00');
  const [shiftEnd, setShiftEnd] = useState('15:00');
  const [summary, setSummary] = useState('');
  const [observations, setObservations] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [customTask, setCustomTask] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Filter other caregivers
  const eligibleReceivers = teamMembers.filter((m) => m.id !== currentUserId);

  const toggleTask = (title: string) => {
    setSelectedTasks((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const addCustomTask = () => {
    if (customTask.trim()) {
      setSelectedTasks((prev) => [...prev, customTask.trim()]);
      setCustomTask('');
    }
  };

  const removeTask = (taskTitle: string) => {
    setSelectedTasks((prev) => prev.filter((t) => t !== taskTitle));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toCaregiverId) {
      setError('Please select the incoming caregiver.');
      return;
    }
    if (!summary.trim() || !observations.trim()) {
      setError('Shift summary and non-clinical observations are required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const today = new Date().toISOString().split('T')[0];
      const startDateTime = new Date(`${today}T${shiftStart}:00`).toISOString();
      const endDateTime = new Date(`${today}T${shiftEnd}:00`).toISOString();

      await onSubmit({
        toCaregiverId,
        shiftStart: startDateTime,
        shiftEnd: endDateTime,
        summary: summary.trim(),
        observations: observations.trim(),
        outstandingTasks: selectedTasks,
      });

      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to submit shift handoff.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Record Shift Handoff</h2>
              <p className="text-xs text-slate-500">Structured transfer of non-clinical observations & tasks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Incoming caregiver (recipient) <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={toCaregiverId}
              onChange={(e) => setToCaregiverId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
            >
              <option value="">Select receiving caregiver...</option>
              {eligibleReceivers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Shift start time
              </label>
              <input
                type="time"
                required
                value={shiftStart}
                onChange={(e) => setShiftStart(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Shift end time
              </label>
              <input
                type="time"
                required
                value={shiftEnd}
                onChange={(e) => setShiftEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Shift summary <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Morning routine went smoothly, garden walk completed"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Non-clinical observations & well-being notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="Note mood, appetite, mobility/stiffness, fluid intake, cognitive engagement... (Do not record clinical diagnosis)"
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Outstanding responsibilities handed over
            </label>

            {/* Checkboxes from active tasks */}
            <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 rounded-lg border border-slate-200">
              {activeTasks.length === 0 ? (
                <p className="text-xs text-slate-400 p-2">No active tasks currently pending.</p>
              ) : (
                activeTasks.map((t) => (
                  <label key={t.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer p-1.5 rounded hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedTasks.includes(t.title)}
                      onChange={() => toggleTask(t.title)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="truncate">{t.title} ({t.priority})</span>
                  </label>
                ))
              )}
            </div>

            {/* Custom additional item input */}
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                placeholder="Or type custom item to transfer..."
                value={customTask}
                onChange={(e) => setCustomTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTask())}
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
              />
              <button
                type="button"
                onClick={addCustomTask}
                className="px-3 py-1.5 text-xs font-medium bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700 flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            {/* Selected items pills */}
            {selectedTasks.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedTasks.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    <span className="truncate max-w-[200px]">{t}</span>
                    <button type="button" onClick={() => removeTask(t)} className="text-emerald-600 hover:text-emerald-900">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit shift handoff'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
