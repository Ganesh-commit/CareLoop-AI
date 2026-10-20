import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  AlertCircle,
  ShieldCheck,
  Check,
  RefreshCw,
  User,
} from 'lucide-react';
import { ConversationMessage, AIProposal } from '../types';
import { ProposalCard } from '../components/ai/ProposalCard';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AIAssistantPage: React.FC = () => {
  const { user, organization } = useAuth();
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    "Show today's pending tasks",
    "Which tasks are overdue?",
    "Summarize today's care-team activities",
    "Show tasks that have no assigned caregiver",
    "Suggest a caregiver for this task based on recorded workload",
    "Summarize the latest handoffs",
    "Create a grocery pickup task for tomorrow at 10 AM",
  ];

  const fetchConversation = async () => {
    try {
      const res: any = await api.get('/ai/conversation');
      if (res.data) {
        setMessages(res.data);
      }
    } catch (err) {
      console.warn('Failed to load conversation history:', err);
    }
  };

  useEffect(() => {
    fetchConversation();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isLoading) return;

    setError('');
    setInputMessage('');

    // Append user message to local state immediately
    const tempUserMsg: ConversationMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      const res: any = await api.post('/ai/chat', { message: text.trim() });
      if (res.success && res.data) {
        const assistantMsg: ConversationMessage = {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          content: res.data.message,
          timestamp: new Date().toISOString(),
          proposal: res.data.proposal,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to get response from AI Assistant.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearConversation = async () => {
    try {
      await api.delete('/ai/conversation');
      setMessages([]);
    } catch (err) {
      console.error('Failed to clear conversation:', err);
    }
  };

  const handleReviewProposal = async (proposalId: string, action: 'approve' | 'reject') => {
    await api.post(`/ai/proposals/${proposalId}/review`, { action });
    // Update local proposal state
    setMessages((prev) =>
      prev.map((m) => {
        if (m.proposal && m.proposal.id === proposalId) {
          return {
            ...m,
            proposal: {
              ...m.proposal,
              status: action === 'approve' ? 'executed' : 'rejected',
            },
          };
        }
        return m;
      })
    );
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto h-[calc(100vh-10rem)] flex flex-col animate-in fade-in duration-200">
      {/* Header Info Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">CareLoop AI Agent</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Tool Calling & Action Proposals
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Coordinating care for <strong>{organization?.recipientName}</strong> &bull; Non-clinical operations assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              onClick={handleClearConversation}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-slate-100 transition-colors flex items-center gap-1.5 border border-slate-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>New Conversation</span>
            </button>
          )}
        </div>
      </div>

      {/* Non-clinical safety notice */}
      <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-2 text-[11px] text-emerald-900 flex items-center gap-2 flex-shrink-0">
        <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span>
          <strong>Non-Clinical Scope:</strong> CareLoop AI coordinates schedules, appointments, and shifts. It never diagnoses conditions or provides medical advice.
        </span>
      </div>

      {/* Main Chat Stream Container */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shadow-inner">
              <Bot className="w-7 h-7" />
            </div>
            <div className="max-w-md">
              <h3 className="text-base font-bold text-slate-900">How can I assist your care team today?</h3>
              <p className="text-xs text-slate-500 mt-1">
                I can inspect upcoming schedules, find overdue tasks, check caregiver workload, summarize handoffs, or propose new responsibilities.
              </p>
            </div>

            {/* Suggested Prompts Pills */}
            <div className="w-full max-w-xl text-left pt-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
                Try asking:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="p-2.5 rounded-xl text-xs font-medium bg-slate-50 hover:bg-brand-50/80 text-slate-700 hover:text-brand-800 border border-slate-200/80 hover:border-brand-300 transition-all text-left flex items-start gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-500 flex-shrink-0 mt-0.5" />
                    <span className="leading-snug">{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-brand-600 text-white rounded-tr-none shadow-md'
                      : 'bg-slate-50 text-slate-800 border border-slate-200/80 rounded-tl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Render Action Proposal Card if present */}
                  {msg.proposal && (
                    <ProposalCard proposal={msg.proposal} onReview={handleReviewProposal} />
                  )}

                  <span
                    className={`text-[10px] mt-2 block ${
                      isUser ? 'text-brand-100 text-right' : 'text-slate-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center flex-shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Loading Spinner Indicator */}
        {isLoading && (
          <div className="flex gap-3 items-center text-xs text-slate-500">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
              </span>
              <span>CareLoop AI is reviewing tasks and evaluating proposals...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Box Footer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-sm flex-shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about tasks, schedules, shift handoffs, or type 'Create a task...' "
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-transparent placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white font-semibold transition-all shadow-md shadow-brand-600/20 flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline text-xs font-bold">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
