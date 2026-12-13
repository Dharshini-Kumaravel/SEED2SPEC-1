import React, { useState } from 'react';
import { ArrowRight, Check, Edit3, LayoutTemplate, Lightbulb, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RecommendationsPage: React.FC = () => {
  const { activeProject, updateRecommendation, setPage } = useApp();
  const [modifyingId, setModifyingId] = useState<string | null>(null);
  const [modNote, setModNote] = useState('');

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Project Selected</h2>
        <p className="text-sm text-slate-600">Select or create a project to review AI recommendations.</p>
        <button onClick={() => setPage('discover')} className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold">
          Create Project
        </button>
      </div>
    );
  }

  const acceptedCount = activeProject.recommendations.filter(
    (r) => r.status === 'accepted' || r.status === 'modified'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Smart Feature Recommendations</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            AI-proposed capabilities for <strong>{activeProject.title}</strong>. Only accepted or modified recommendations enter your approved scope and Visual Blueprint.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30">
            {acceptedCount} Accepted into Scope
          </span>
          <button
            onClick={() => setPage('blueprint')}
            className="btn-teal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
          >
            <LayoutTemplate className="w-4 h-4" />
            Visual Blueprint
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeProject.recommendations.map((rec) => (
          <div
            key={rec.id}
            className={`s2s-card rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
              rec.status === 'accepted' || rec.status === 'modified'
                ? 'border-[#10B99A]/50 bg-[#E8F8F4]/25'
                : rec.status === 'rejected'
                ? 'opacity-70'
                : ''
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#071A33]">
                  <span className="w-7 h-7 rounded-lg bg-[#EAF3FA] text-[#176DB2] flex items-center justify-center shrink-0">
                    <Lightbulb className="w-4 h-4" />
                  </span>
                  {rec.title}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    rec.priority === 'Essential'
                      ? 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25'
                      : 'bg-[#F5F8FA] text-slate-600 border-slate-200'
                  }`}
                >
                  {rec.priority}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{rec.description}</p>
              <p className="text-xs text-slate-600 bg-[#F5F8FA] border border-slate-200/70 p-2.5 rounded-xl">
                <strong className="text-[#071A33]">Why it helps:</strong> {rec.whyUseful}
              </p>
              {rec.modifiedNote && (
                <p className="text-xs text-[#176DB2] font-semibold">
                  Custom adjustment: {rec.modifiedNote}
                </p>
              )}
            </div>

            {modifyingId === rec.id ? (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <input
                  value={modNote}
                  onChange={(e) => setModNote(e.target.value)}
                  placeholder="Specify how you want to tailor this feature..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      updateRecommendation(rec.id, 'modified', modNote);
                      setModifyingId(null);
                      setModNote('');
                    }}
                    className="btn-teal px-3.5 py-1.5 rounded-lg text-xs font-bold"
                  >
                    Save & Accept
                  </button>
                  <button
                    onClick={() => setModifyingId(null)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <span className="text-[11px] font-bold uppercase text-slate-400">
                  Status: {rec.status}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateRecommendation(rec.id, 'accepted')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      rec.status === 'accepted'
                        ? 'bg-[#10B99A] text-white'
                        : 'bg-[#E8F8F4] text-[#0b7a65] hover:bg-[#d6f2ea]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Accept
                  </button>
                  <button
                    onClick={() => {
                      setModifyingId(rec.id);
                      setModNote(rec.modifiedNote || '');
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      rec.status === 'modified'
                        ? 'bg-[#176DB2] text-white'
                        : 'bg-[#EAF3FA] text-[#176DB2] hover:bg-[#dcecf8]'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Modify
                  </button>
                  <button
                    onClick={() => updateRecommendation(rec.id, 'rejected')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      rec.status === 'rejected'
                        ? 'bg-rose-600 text-white'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
