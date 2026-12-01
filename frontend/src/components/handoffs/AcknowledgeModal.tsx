import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Handoff } from '../../types';

interface AcknowledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAcknowledge: (handoffId: string, notes?: string) => Promise<void>;
  handoff: Handoff | null;
}

export const AcknowledgeModal: React.FC<AcknowledgeModalProps> = ({
  isOpen,
  onClose,
  onAcknowledge,
  handoff,
}) => {
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !handoff) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError('');
      await onAcknowledge(handoff.id, notes.trim() || undefined);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to acknowledge handoff.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-royal-50 text-royal-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Review & Acknowledge Shift</h2>
              <p className="text-xs text-slate-500">From {handoff.fromCaregiverName} to {handoff.toCaregiverName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs text-slate-700">
          <div>
            <span className="font-bold text-slate-500 uppercase">Summary:</span>
            <p className="font-semibold text-slate-900 mt-0.5">{handoff.summary}</p>
          </div>
          <div>
            <span className="font-bold text-slate-500 uppercase">Observations:</span>
            <p className="text-slate-800 mt-0.5 whitespace-pre-wrap">{handoff.observations}</p>
          </div>
          {handoff.outstandingTasks && handoff.outstandingTasks.length > 0 && (
            <div>
              <span className="font-bold text-slate-500 uppercase">Transferred Tasks:</span>
              <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-800 font-medium">
                {handoff.outstandingTasks.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Acknowledgement Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Received notes. Eleanor is resting, ready for afternoon tasks."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-royal-600 hover:bg-royal-700 shadow-md shadow-royal-600/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Acknowledging...' : 'Confirm & Acknowledge Shift'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
