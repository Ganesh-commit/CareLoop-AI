import React, { useState, useEffect } from 'react';
import {
  FileText,
  Copy,
  Printer,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Check,
} from 'lucide-react';
import { DailySummaryData } from '../types';
import { api } from '../services/api';

export const DailySummaryPage: React.FC = () => {
  const [summary, setSummary] = useState<DailySummaryData | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get('/ai/summary');
      if (res.data) {
        setSummary(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch daily summary:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleCopy = () => {
    if (!summary) return;
    const text = `CARELOOP AI — DAILY CARE COORDINATION BRIEFING
Recipient: ${summary.recipientName} (${summary.organizationName})
Date: ${summary.date}

EXECUTIVE BRIEF:
${summary.executiveBrief}

RECORDED FACTS:
- Completed Tasks: ${summary.facts.completedTasksCount}
- Active Pending Tasks: ${summary.facts.pendingTasksCount}
- Overdue Tasks: ${summary.facts.overdueTasksCount}
- Unassigned Responsibilities: ${summary.facts.unassignedTasksCount}

RECOMMENDATIONS:
${summary.aiRecommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Generating care circle daily summary...
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Summary currently unavailable.
      </div>
    );
  }

  const f = summary.facts;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Executive daily briefing</h2>
            {summary.isDemoSimulation && (
              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200">
                Sample data
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Synthesized briefing of completed duties, active priorities, and coordination advice
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-2.5 py-1.5 rounded text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-royal-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-2.5 py-1.5 rounded text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Main Dispatch Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
          <div>
            <span className="text-slate-400">Care recipient:</span>{' '}
            <strong className="text-slate-900">{summary.recipientName}</strong>{' '}
            <span className="text-slate-400">({summary.organizationName})</span>
          </div>
          <span className="font-mono text-slate-500">{summary.date}</span>
        </div>

        {/* Executive Narrative */}
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Executive overview
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">
            {summary.executiveBrief}
          </p>
        </div>

        {/* Recorded Facts Grid */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Recorded facts
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 text-[11px] block">Completed duties</span>
              <span className="text-lg font-semibold text-slate-900 tabular-nums">
                {f.completedTasksCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 text-[11px] block">Active tasks</span>
              <span className="text-lg font-semibold text-slate-900 tabular-nums">
                {f.pendingTasksCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 text-[11px] block">Overdue items</span>
              <span className={`text-lg font-semibold tabular-nums ${f.overdueTasksCount > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {f.overdueTasksCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
              <span className="text-slate-500 text-[11px] block">Unassigned</span>
              <span className={`text-lg font-semibold tabular-nums ${f.unassignedTasksCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
                {f.unassignedTasksCount}
              </span>
            </div>
          </div>
        </div>

        {/* AI Recommendations */}
        {summary.aiRecommendations.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Recommended coordination actions
            </h3>
            <div className="space-y-1.5 text-xs text-slate-700">
              {summary.aiRecommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded bg-slate-50 border border-slate-200/60">
                  <span className="text-royal-600 font-bold">•</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
