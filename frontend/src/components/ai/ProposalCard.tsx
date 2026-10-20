import React, { useState } from 'react';
import { Sparkles, Check, X, ShieldAlert, CheckCircle2, Clock, User, Tag } from 'lucide-react';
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
    <div className="mt-3 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-700/80">
      <div className="flex items-center justify-between pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            AI Action Proposal
          </span>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
            status === 'executed'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : status === 'rejected'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
          }`}
        >
          {status === 'executed' ? 'Executed' : status === 'rejected' ? 'Rejected' : 'Pending Confirmation'}
        </span>
      </div>

      <div className="mt-3 space-y-2 text-xs">
        <h4 className="text-sm font-bold text-white">{proposal.title}</h4>
        <p className="text-slate-300 leading-relaxed italic">"{proposal.rationale}"</p>

        {/* Structured proposed payload details */}
        <div className="mt-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5 font-mono text-[11px] text-slate-300">
          {p.title && (
            <div>
              <span className="text-slate-500">Proposed Title:</span> <span className="text-emerald-300 font-semibold">{p.title}</span>
            </div>
          )}
          {p.category && (
            <div>
              <span className="text-slate-500">Category:</span> <span className="capitalize">{p.category}</span>
            </div>
          )}
          {p.priority && (
            <div>
              <span className="text-slate-500">Priority:</span> <span className="uppercase font-bold text-amber-400">{p.priority}</span>
            </div>
          )}
          {p.dueTime && (
            <div>
              <span className="text-slate-500">Proposed Due:</span> {new Date(p.dueTime).toLocaleString()}
            </div>
          )}
          {p.assignedCaregiverName && (
            <div>
              <span className="text-slate-500">Target Assignee:</span> <span className="text-white font-semibold">{p.assignedCaregiverName}</span>
            </div>
          )}
          {p.previousCaregiverName && (
            <div>
              <span className="text-slate-500">Reassigned From:</span> {p.previousCaregiverName}
            </div>
          )}
        </div>
      </div>

      {/* Action Confirmation Buttons */}
      {status === 'pending' ? (
        <div className="mt-4 pt-3 border-t border-slate-700/80 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-400 hidden sm:inline flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Consequential action requires confirmation
          </span>

          <div className="flex items-center gap-2 ml-auto">
            <button
              disabled={isProcessing}
              onClick={() => handleAction('reject')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700 transition-colors disabled:opacity-50"
            >
              Reject
            </button>
            <button
              disabled={isProcessing}
              onClick={() => handleAction('approve')}
              className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {isProcessing ? 'Applying...' : 'Confirm & Apply Changes'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 pt-3 border-t border-slate-700/80 flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>
            Proposal {status === 'executed' ? 'confirmed and applied to database.' : 'declined and discarded.'}
          </span>
        </div>
      )}
    </div>
  );
};
