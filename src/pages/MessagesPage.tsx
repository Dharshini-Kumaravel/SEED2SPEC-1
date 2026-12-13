import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MessagesPage: React.FC = () => {
  const { activeProject, role, addMessageReply, confirmAnswerInBrief, setPage } = useApp();
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Project Selected</h2>
        <p className="text-sm text-slate-600">Select or create a project to view client-developer Q&A threads.</p>
        <button
          onClick={() => setPage(role === 'client' ? 'discover' : 'dev-projects')}
          className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
        >
          Go to Projects
        </button>
      </div>
    );
  }

  const handleReply = (threadId: string) => {
    const text = replyText[threadId]?.trim();
    if (!text) return;
    addMessageReply(threadId, text);
    setReplyText({ ...replyText, [threadId]: '' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Messages & Clarification Q&A</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Requirement-linked collaboration threads for <strong>{activeProject.title}</strong>.
          </p>
        </div>
        {role === 'developer' && (
          <button
            onClick={() => setPage('dev-ask')}
            className="btn-teal px-4 py-2 rounded-xl text-xs font-bold"
          >
            Ask New Question
          </button>
        )}
      </div>

      {activeProject.messages.length === 0 ? (
        <div className="s2s-card rounded-2xl p-8 text-center text-sm text-slate-500">
          No messages yet. Developers can raise requirement-linked questions from the Ask / Clarification page.
        </div>
      ) : (
        <div className="space-y-4">
          {activeProject.messages.map((thread) => (
            <div key={thread.id} className="s2s-card rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#176DB2]" />
                    <h3 className="font-bold text-sm text-[#071A33]">{thread.subject}</h3>
                  </div>
                  {thread.requirementTitle && (
                    <div className="text-xs font-semibold text-[#176DB2] mt-0.5">
                      Linked Requirement: {thread.requirementTitle}
                    </div>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    thread.status === 'confirmed_in_brief'
                      ? 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/30'
                      : thread.status === 'answered'
                      ? 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {thread.status === 'confirmed_in_brief'
                    ? 'Confirmed in Brief'
                    : thread.status === 'answered'
                    ? 'Answered'
                    : 'Pending Client Response'}
                </span>
              </div>

              <div className="space-y-2.5">
                {thread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl text-xs border ${
                      m.sender === 'developer'
                        ? 'bg-[#E8F8F4]/60 border-[#10B99A]/25'
                        : 'bg-[#EAF3FA]/60 border-[#176DB2]/25'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[#071A33]">
                        {m.senderName} ({m.sender === 'developer' ? 'Developer' : 'Client'})
                      </span>
                      <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <input
                  value={replyText[thread.id] || ''}
                  onChange={(e) => setReplyText({ ...replyText, [thread.id]: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleReply(thread.id);
                    }
                  }}
                  placeholder="Write a reply..."
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                />
                <button
                  onClick={() => handleReply(thread.id)}
                  className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
                {role === 'client' && thread.status === 'answered' && (
                  <button
                    onClick={() => confirmAnswerInBrief(thread.id)}
                    className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirm in Brief
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
