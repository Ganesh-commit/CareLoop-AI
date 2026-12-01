import React, { useState } from 'react';
import { Check, X, ShieldAlert, CheckCircle2, Clock, User, Tag } from 'lucide-react';
import { AIProposal } from '../../types';

interface ProposalCardProps {
  proposal: AIProposal;
  onReview: (proposalId: string, action: 'approve' | 'reject') => Promise<void>;
}

export const ProposalCard: React.FC<ProposalCardProps> = ({ proposal, onReview }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState(proposal.status);

  const handleAction = async (action: 'approve' | 'reject') => {
    try {
      setIsProcessing(true);
      await onReview(proposal.id, action);
      setStatus(action === 'approve' ? 'executed' : 'rejected');
    } catch (err) {
      console.error('Failed to review proposal:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const p = proposal.payload;

  return (
    <div className="mt-3 bg-slate-900 text-slate-100 rounded-xl p-4 border border-slate-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">
            Action proposal
          </span>
        </div>

        <span
          className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
            status === 'executed'
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
              : status === 'rejected'
              ? 'bg-rose-950/80 text-rose-300 border-rose-800'
              : 'bg-amber-950/80 text-amber-300 border-amber-800'
          }`}
        >
          {status === 'executed' ? 'Applied' : status === 'rejected' ? 'Declined' : 'Awaiting confirmation'}
        </span>
      </div>

      <div className="mt-3 space-y-2 text-xs">
        <h4 className="text-sm font-medium text-white">{proposal.title}</h4>
        <p className="text-slate-400 leading-relaxed">{proposal.rationale}</p>

        {/* Structured proposed payload details */}
        <div className="mt-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs text-slate-300 tabular-nums">
          {p.title && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Task title:</span>
              <span className="text-slate-200 font-medium">{p.title}</span>
            </div>
          )}
          {p.category && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Category:</span>
              <span className="capitalize text-slate-300">{p.category}</span>
            </div>
          )}
          {p.priority && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Priority:</span>
              <span className="capitalize font-medium text-amber-400">{p.priority}</span>
            </div>
          )}
          {p.dueTime && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Proposed due:</span>
              <span className="text-slate-300">{new Date(p.dueTime).toLocaleString()}</span>
            </div>
          )}
          {p.assignedCaregiverName && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Assignee:</span>
              <span className="text-white font-medium">{p.assignedCaregiverName}</span>
            </div>
          )}
          {p.previousCaregiverName && (
            <div className="flex items-baseline gap-2">
              <span className="text-slate-500 w-24 flex-shrink-0">Reassigned from:</span>
              <span className="text-slate-400">{p.previousCaregiverName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Actions */}
      {status === 'pending' ? (
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Requires human confirmation before updating care circle</span>
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={isProcessing}
              onClick={() => handleAction('reject')}
              className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700 transition-colors disabled:opacity-50"
            >
              Decline
            </button>
            <button
              disabled={isProcessing}
              onClick={() => handleAction('approve')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 shadow-sm shadow-royal-600/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isProcessing ? 'Applying...' : 'Confirm & apply'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>
            {status === 'executed' ? 'Changes applied to care circle.' : 'Proposal declined.'}
          </span>
        </div>
      )}
    </div>
  );
};
