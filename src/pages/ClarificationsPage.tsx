import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, LayoutTemplate, SkipForward } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ClarificationsPage: React.FC = () => {
  const { activeProject, answerClarification, skipClarification, setPage } = useApp();
  const [customText, setCustomText] = useState('');

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Project Selected</h2>
        <p className="text-sm text-slate-600">Select or create a project to answer AI clarifications.</p>
        <button onClick={() => setPage('discover')} className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold">
          Create Project
        </button>
      </div>
    );
  }

  const total = activeProject.clarifications.length;
  const answeredList = activeProject.clarifications.filter((c) => c.answered);
  const current = activeProject.clarifications.find((c) => !c.answered && !c.skipped);

  const handleAnswer = (answer: string) => {
    if (!current || !answer.trim()) return;
    answerClarification(current.id, answer.trim());
    setCustomText('');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">AI Clarification Assistant</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Resolve missing or ambiguous details for <strong>{activeProject.title}</strong> one focused question at a time.
          </p>
        </div>
        <div className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30">
          {answeredList.length} / {total} Resolved
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full bg-[#10B99A] transition-all duration-300"
          style={{ width: `${Math.round((answeredList.length / Math.max(total, 1)) * 100)}%` }}
        />
      </div>

      {/* Active Question */}
      {current ? (
        <div className="s2s-card rounded-2xl p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3FA] text-[#176DB2] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#176DB2] uppercase tracking-wider">
                SEED2SPEC AI Assistant
              </div>
              <h2 className="text-lg font-bold text-[#071A33] mt-0.5">{current.question}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {current.options.map((opt) => (
              <button
                key={opt}
                onClick={() => handleAnswer(opt)}
                className="text-left px-4 py-3 rounded-xl border border-slate-200 bg-[#F5F8FA]/60 hover:border-[#10B99A] hover:bg-[#E8F8F4]/70 text-sm font-semibold text-[#071A33] transition"
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            <input
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAnswer(customText);
                }
              }}
              placeholder="Or type your own specification..."
              className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
            />
            <button
              onClick={() => handleAnswer(customText)}
              disabled={!customText.trim()}
              className="btn-teal px-4 py-2.5 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              Submit Answer
            </button>
            <button
              onClick={() => skipClarification(current.id)}
              className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip
            </button>
          </div>
        </div>
      ) : (
        <div className="s2s-card rounded-2xl p-8 text-center space-y-4 bg-[#E8F8F4]/40 border-[#10B99A]/30">
          <CheckCircle2 className="w-11 h-11 text-[#10B99A] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[#071A33]">All Clarifications Completed!</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Your answers have updated the confirmed requirements. Review smart feature recommendations or generate your Visual Project Blueprint next.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              onClick={() => setPage('recommendations')}
              className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-bold hover:border-[#176DB2]"
            >
              Review Recommendations
            </button>
            <button
              onClick={() => setPage('blueprint')}
              className="btn-teal inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold"
            >
              <LayoutTemplate className="w-4 h-4" />
              Generate Visual Blueprint
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Previous Question History */}
      {answeredList.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#071A33]">Confirmed Clarification History</h3>
          {answeredList.map((item) => (
            <div key={item.id} className="s2s-card rounded-xl p-4 text-xs">
              <div className="font-bold text-[#071A33]">{item.question}</div>
              <div className="mt-1 text-[#0b7a65] font-semibold">
                Confirmed Answer: {item.selectedAnswer}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
