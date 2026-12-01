import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Trash2,
  AlertCircle,
  ShieldCheck,
  Check,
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
    <div className="space-y-4 max-w-4xl mx-auto h-[calc(100vh-8.5rem)] flex flex-col">
      {/* Header Info Banner */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-royal-600 to-iris-600 flex items-center justify-center text-white shadow-md shadow-royal-600/20 flex-shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">CareLoop AI assistant</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-royal-50 text-royal-700 border border-royal-200/80">
                Allowlisted tools
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Operational coordination for <strong className="text-slate-800">{organization?.recipientName}</strong> &bull; Non-clinical queries only
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClearConversation}
            className="px-2.5 py-1 rounded text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5 border border-slate-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Non-clinical safety notice */}
      <div className="bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs text-slate-600 flex items-center gap-2 flex-shrink-0">
        <ShieldCheck className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
        <span>
          <strong>Non-clinical scope:</strong> Coordinates non-clinical scheduling and routines. Does not diagnose or prescribe.
        </span>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200/90 p-4 overflow-y-auto space-y-3.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div className="max-w-md">
              <h3 className="text-sm font-semibold text-slate-900">Care assistant ready</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Inspect care schedules, identify overdue items, check caregiver coverage, or propose new responsibilities.
              </p>
            </div>

            {/* Suggested Prompts */}
            <div className="w-full max-w-lg text-left pt-2">
              <span className="text-[11px] font-medium text-slate-400 block mb-2 text-center">
                Suggested queries
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="p-2.5 rounded-xl text-xs text-slate-800 bg-slate-50 hover:bg-royal-50 hover:text-royal-900 hover:border-royal-200 border border-slate-200/80 transition-all text-left font-medium shadow-xs"
                  >
                    {prompt}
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
                className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-royal-600 to-iris-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-xl rounded-xl p-3 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-800 border border-slate-200'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Proposed Action Card */}
                  {msg.proposal && (
                    <ProposalCard proposal={msg.proposal} onReview={handleReviewProposal} />
                  )}

                  <span
                    className={`text-[10px] mt-1.5 block tabular-nums ${
                      isUser ? 'text-slate-400 text-right' : 'text-slate-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-md bg-slate-800 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Loading state */}
        {isLoading && (
          <div className="flex gap-2.5 items-center text-xs text-slate-500">
            <div className="w-7 h-7 rounded-md bg-emerald-600 text-white flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-xs text-slate-600">
              Checking records and evaluating proposal...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Form */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-2 flex-shrink-0">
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
            className="flex-1 px-3 py-1.5 text-xs bg-transparent placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-4 py-2 rounded-xl bg-royal-600 hover:bg-royal-700 disabled:opacity-40 text-white font-semibold text-xs shadow-sm shadow-royal-600/20 transition-all flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
