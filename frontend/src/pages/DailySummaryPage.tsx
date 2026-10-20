import React, { useState, useEffect } from 'react';
import {
  FileText,
  Copy,
  Printer,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  ArrowRightLeft,
  Check,
  ShieldAlert,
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

ACTIONABLE AI RECOMMENDATIONS:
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
      <div className="p-12 text-center text-sm text-slate-500">
        Generating Care Circle daily summary...
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="p-12 text-center text-sm text-slate-500">
        Summary currently unavailable. Please check backend connection.
      </div>
    );
  }

  const f = summary.facts;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-200">
      {/* Top Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Daily Summary Briefing</h2>
            {summary.isDemoSimulation && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Demo Demonstration
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Automated synthesis of completed duties, active priorities, and AI coordination advice.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm transition-all flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Brief'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Main Printable Document Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600">
              Care Coordination Daily Brief
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              Care Recipient: {summary.recipientName}
            </h3>
            <p className="text-xs text-slate-500 font-medium">{summary.organizationName}</p>
          </div>

          <div className="text-right">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {summary.date}
            </span>
          </div>
        </div>

        {/* Section 1: Executive Narrative Briefing */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Executive Summary
          </h4>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-800 leading-relaxed font-serif">
            {summary.executiveBrief}
          </div>
        </div>

        {/* Section 2: Recorded Facts Grid */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Recorded Database Facts
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mb-4">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <span className="text-2xl font-black text-emerald-700">{f.completedTasksCount}</span>
              <p className="text-[11px] text-emerald-800 font-medium mt-0.5">Tasks Completed</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
              <span className="text-2xl font-black text-blue-700">{f.pendingTasksCount}</span>
              <p className="text-[11px] text-blue-800 font-medium mt-0.5">Active Remaining</p>
            </div>
            <div className="p-3 bg-rose-50 rounded-xl border border-rose-100">
              <span className="text-2xl font-black text-rose-700">{f.overdueTasksCount}</span>
              <p className="text-[11px] text-rose-800 font-medium mt-0.5">Overdue Tasks</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
              <span className="text-2xl font-black text-amber-700">{f.unassignedTasksCount}</span>
              <p className="text-[11px] text-amber-800 font-medium mt-0.5">Unassigned</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Completed */}
            {f.completedTasks.length > 0 && (
              <div>
                <h5 className="font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Completed Today
                </h5>
                <ul className="space-y-1 pl-5 list-disc text-slate-600">
                  {f.completedTasks.map((t) => (
                    <li key={t.id}>
                      <strong>{t.title}</strong> &bull; Completed by {t.caregiver}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Overdue */}
            {f.overdueTasks.length > 0 && (
              <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl">
                <h5 className="font-bold text-rose-800 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Overdue Responsibilities Requiring Escalation
                </h5>
                <ul className="space-y-1 pl-5 list-disc text-rose-900 font-medium">
                  {f.overdueTasks.map((t) => (
                    <li key={t.id}>
                      {t.title} (Priority: {t.priority}) &bull; Assigned to: {t.caregiver}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Upcoming Appointments */}
            {f.upcomingAppointments.length > 0 && (
              <div>
                <h5 className="font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" /> Appointments in Next 48 Hours
                </h5>
                <ul className="space-y-1 pl-5 list-disc text-slate-600">
                  {f.upcomingAppointments.map((a) => (
                    <li key={a.id}>
                      <strong>{a.title}</strong> at {a.location} &bull; Escort: {a.caregiver} (
                      {new Date(a.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Latest Handoff Snippet */}
            {f.recentHandoff && (
              <div>
                <h5 className="font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-teal-600" /> Latest Shift Transition
                </h5>
                <p className="text-slate-600 pl-5">
                  Shift from <strong>{f.recentHandoff.from}</strong> to <strong>{f.recentHandoff.to}</strong> &bull;{' '}
                  Status: <span className="capitalize">{f.recentHandoff.status.replace('_', ' ')}</span> &bull;{' '}
                  <em>"{f.recentHandoff.summary}"</em>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Actionable AI Recommendations */}
        <div className="border-t border-slate-200 pt-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            Synthesized AI Recommendations (Non-Clinical Workflow)
          </h4>
          <div className="space-y-2">
            {summary.aiRecommendations.map((rec, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs text-slate-800 flex items-start gap-2.5"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-200/60 text-emerald-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <p className="leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Non-clinical Disclaimer Footer */}
        <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 leading-normal text-center">
          CareLoop AI Daily Briefing is intended for everyday non-clinical care coordination and schedule tracking.
          It does not diagnose medical conditions, prescribe medication, or provide clinical care.
        </div>
      </div>
    </div>
  );
};
