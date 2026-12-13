import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Flag,
  Gauge,
  GitBranch,
  Globe,
  HelpCircle,
  LayoutTemplate,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MULTILINGUAL_SAMPLES, calculateProjectReadiness } from '../data/mockData';
import type { RequirementStatus } from '../types';

type TabId = 'requirements' | 'flags' | 'validation' | 'scoreboard' | 'multilingual';

export const RequirementAnalysis: React.FC = () => {
  const {
    activeProject,
    updateRequirementStatus,
    editRequirement,
    resolveFlag,
    resolveConflict,
    setPage,
  } = useApp();

  const [tab, setTab] = useState<TabId>('requirements');
  const [filter, setFilter] = useState<'all' | RequirementStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editExp, setEditExp] = useState('');
  const [conflictDrafts, setConflictDrafts] = useState<Record<string, string>>({});
  const [flagDrafts, setFlagDrafts] = useState<Record<string, string>>({});
  const [selectedLang, setSelectedLang] = useState<
    'English' | 'Tamil' | 'Hindi' | 'Telugu' | 'Malayalam'
  >('Tamil');

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Project Selected</h2>
        <p className="text-sm text-slate-600">Create a project first to inspect AI requirement analysis.</p>
        <button onClick={() => setPage('discover')} className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold">
          Create Project
        </button>
      </div>
    );
  }

  const metrics = calculateProjectReadiness(activeProject);
  const filteredReqs =
    filter === 'all'
      ? activeProject.requirements
      : activeProject.requirements.filter((r) => r.status === filter);

  const langSample =
    MULTILINGUAL_SAMPLES.find((s) => s.language === selectedLang) || MULTILINGUAL_SAMPLES[0];

  const statusBadge = (status: RequirementStatus) => {
    if (status === 'confirmed') return 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/30';
    if (status === 'unclear') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const totalBar = Math.max(metrics.totalReqs, 1);
  const confirmedPct = Math.round((metrics.confirmedCount / totalBar) * 100);
  const unclearPct = Math.round((metrics.unclearCount / totalBar) * 100);
  const missingPct = Math.max(0, 100 - confirmedPct - unclearPct);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">
            Requirement Analysis & Readiness
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Project: <strong className="text-[#071A33]">{activeProject.title}</strong> •{' '}
            <span className="italic">"{activeProject.rawRequest}"</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setPage('clarifications')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/25 text-xs font-bold hover:bg-[#dcecf8] transition"
          >
            <HelpCircle className="w-4 h-4" />
            Clarifications ({metrics.pendingClarifications})
          </button>
          <button
            onClick={() => setPage('blueprint')}
            className="btn-teal inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
          >
            <LayoutTemplate className="w-4 h-4" />
            Visual Blueprint
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'requirements', label: `Requirements (${metrics.totalReqs})`, icon: CheckCircle2 },
          { id: 'flags', label: `Green & Red Flags (${activeProject.flags.length})`, icon: Flag },
          { id: 'validation', label: 'Conflicts & Dependencies', icon: GitBranch },
          { id: 'scoreboard', label: `Readiness Dashboard (${metrics.overallScore}%)`, icon: Gauge },
          { id: 'multilingual', label: 'Multilingual Support', icon: Globe },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as TabId)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[#071A33] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-[#176DB2] hover:text-[#176DB2]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Extracted Requirements */}
      {tab === 'requirements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${metrics.totalReqs})` },
                { id: 'confirmed', label: `Confirmed (${metrics.confirmedCount})` },
                { id: 'unclear', label: `Unclear (${metrics.unclearCount})` },
                { id: 'missing', label: `Missing (${metrics.missingCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  filter === f.id
                    ? 'bg-[#071A33] text-white border-[#071A33]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-[#F5F8FA]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredReqs.map((req) => (
              <div key={req.id} className="s2s-card rounded-2xl p-5">
                {editingId === req.id ? (
                  <div className="space-y-3">
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                    />
                    <textarea
                      value={editExp}
                      onChange={(e) => setEditExp(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          editRequirement(req.id, editTitle, editExp);
                          setEditingId(null);
                        }}
                        className="btn-teal px-3.5 py-1.5 rounded-lg text-xs font-bold"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${statusBadge(
                            req.status
                          )}`}
                        >
                          {req.status}
                        </span>
                        {req.category && (
                          <span className="px-2 py-0.5 rounded-md bg-[#F5F8FA] text-slate-500 text-[10px] font-semibold border border-slate-200">
                            {req.category}
                          </span>
                        )}
                        <h3 className="font-bold text-sm text-[#071A33]">{req.title}</h3>
                      </div>
                      {req.statement && (
                        <p className="text-xs text-slate-500">
                          Supporting statement: <span className="italic">"{req.statement}"</span>
                        </p>
                      )}
                      <p className="text-xs text-slate-600">{req.explanation}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setEditingId(req.id);
                          setEditTitle(req.title);
                          setEditExp(req.explanation);
                        }}
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-[#F5F8FA]"
                        title="Edit requirement"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {req.status !== 'confirmed' ? (
                        <button
                          onClick={() => updateRequirementStatus(req.id, 'confirmed')}
                          className="btn-teal px-3 py-1.5 rounded-lg text-xs font-bold"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          onClick={() => updateRequirementStatus(req.id, 'unclear')}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                        >
                          Mark Unclear
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Green & Red Flag Analyzer */}
      {tab === 'flags' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#EAF3FA] border border-[#176DB2]/25 text-xs text-[#071A33]">
            <strong>Clarity Signals:</strong> Teal Green flags highlight actionable requirements, Amber flags highlight subjective wording, and Red flags mark missing technical decisions.
          </div>
          {activeProject.flags.map((flag) => (
            <div key={flag.id} className="s2s-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    flag.type === 'green'
                      ? 'bg-[#E8F8F4] text-[#0b7a65] border-[#10B99A]/30'
                      : flag.type === 'red'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {flag.label}
                </span>
                {flag.resolved ? (
                  <span className="text-xs font-bold text-[#10B99A]">✓ Resolved</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      value={flagDrafts[flag.id] || ''}
                      onChange={(e) =>
                        setFlagDrafts({ ...flagDrafts, [flag.id]: e.target.value })
                      }
                      placeholder="Add clarification note..."
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      onClick={() =>
                        resolveFlag(flag.id, flagDrafts[flag.id]?.trim() || 'Clarified by client')
                      }
                      className="btn-teal px-3 py-1.5 rounded-lg text-xs font-bold"
                    >
                      Resolve Flag
                    </button>
                  </div>
                )}
              </div>
              <div className="text-sm font-bold text-[#071A33]">"{flag.sentence}"</div>
              <p className="text-xs text-slate-600">
                <strong>Why flagged:</strong> {flag.reason}
              </p>
              <p className="text-xs text-[#176DB2] bg-[#EAF3FA]/60 p-2.5 rounded-lg">
                <strong>Recommended question:</strong> {flag.question}
              </p>
              {flag.resolutionNote && (
                <p className="text-xs text-[#0b7a65] font-semibold">
                  Resolution: {flag.resolutionNote}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Validation, Conflicts & Dependencies */}
      {tab === 'validation' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#071A33] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              Conflict Detection ({activeProject.conflicts.length})
            </h2>
            {activeProject.conflicts.length === 0 ? (
              <div className="s2s-card rounded-2xl p-5 text-sm text-[#0b7a65] bg-[#E8F8F4]/50 border-[#10B99A]/30">
                No requirement contradictions detected in the current scope.
              </div>
            ) : (
              activeProject.conflicts.map((c) => (
                <div key={c.id} className="s2s-card rounded-2xl p-5 space-y-3 border-l-4 border-l-rose-500">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-rose-700 uppercase">
                      {c.resolved ? 'Conflict Resolved' : 'Contradiction Detected'}
                    </span>
                    {!c.resolved && (
                      <div className="flex items-center gap-2">
                        <input
                          value={conflictDrafts[c.id] || ''}
                          onChange={(e) =>
                            setConflictDrafts({ ...conflictDrafts, [c.id]: e.target.value })
                          }
                          placeholder="Decision to resolve conflict..."
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs w-56"
                        />
                        <button
                          onClick={() =>
                            resolveConflict(
                              c.id,
                              conflictDrafts[c.id]?.trim() ||
                                'Confirmed primary workflow rule with client.'
                            )
                          }
                          className="btn-teal px-3 py-1.5 rounded-lg text-xs font-bold"
                        >
                          Resolve Conflict
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200">
                      {c.reqAText}
                    </div>
                    <div className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200">
                      {c.reqBText}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{c.explanation}</p>
                  <p className="text-xs text-[#176DB2] bg-[#EAF3FA]/60 p-2.5 rounded-lg">
                    <strong>AI Clarification:</strong> {c.aiQuestion}
                  </p>
                  {c.resolved && c.resolution && (
                    <p className="text-xs text-[#0b7a65] font-bold">
                      Resolution: {c.resolution}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#071A33] flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#176DB2]" />
              Dependencies & Scope Impact ({activeProject.dependencies.length})
            </h2>
            {activeProject.dependencies.length === 0 ? (
              <div className="s2s-card rounded-2xl p-5 text-sm text-slate-500">
                No cross-module dependencies recorded yet.
              </div>
            ) : (
              activeProject.dependencies.map((d) => (
                <div key={d.id} className="s2s-card rounded-2xl p-5 space-y-2">
                  <h3 className="font-bold text-sm text-[#071A33]">{d.title}</h3>
                  <p className="text-xs text-slate-600">{d.description}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {d.dependsOn.map((dep) => (
                      <span
                        key={dep}
                        className="px-2.5 py-1 rounded-lg bg-[#EAF3FA] text-[#176DB2] text-xs font-semibold border border-[#176DB2]/20"
                      >
                        Depends on: {dep}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Scope Impact:</strong> {d.scopeImpact}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Readiness Dashboard (calculated from real project data) */}
      {tab === 'scoreboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="s2s-card rounded-2xl p-5">
              <div className="text-xs text-slate-500 font-semibold">Overall Readiness Score</div>
              <div className="mt-2 text-3xl font-extrabold text-[#10B99A]">
                {metrics.overallScore}%
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#10B99A] rounded-full transition-all"
                  style={{ width: `${metrics.overallScore}%` }}
                />
              </div>
            </div>

            <div className="s2s-card rounded-2xl p-5">
              <div className="text-xs text-slate-500 font-semibold">Requirement Clarity</div>
              <div className="mt-2 text-3xl font-extrabold text-[#176DB2]">
                {metrics.clarityScore}%
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#176DB2] rounded-full transition-all"
                  style={{ width: `${metrics.clarityScore}%` }}
                />
              </div>
            </div>

            <div className="s2s-card rounded-2xl p-5">
              <div className="text-xs text-slate-500 font-semibold">Pending Clarifications</div>
              <div className="mt-2 text-3xl font-extrabold text-amber-600">
                {metrics.pendingClarifications}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {metrics.answeredClars} of {metrics.totalClars} answered
              </div>
            </div>

            <div className="s2s-card rounded-2xl p-5">
              <div className="text-xs text-slate-500 font-semibold">Unresolved Conflicts</div>
              <div className="mt-2 text-3xl font-extrabold text-rose-600">
                {metrics.unresolvedConflicts}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {metrics.missingCount} missing requirements
              </div>
            </div>
          </div>

          {/* Visual Breakdown Chart */}
          <div className="s2s-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#071A33]">
                Requirement Composition Breakdown
              </h3>
              <span className="text-xs text-slate-500">
                Computed dynamically from {metrics.totalReqs} extracted requirement(s)
              </span>
            </div>

            <div className="h-5 rounded-full overflow-hidden flex bg-slate-100">
              {confirmedPct > 0 && (
                <div
                  className="bg-[#10B99A] h-full transition-all"
                  style={{ width: `${confirmedPct}%` }}
                  title={`Confirmed: ${metrics.confirmedCount}`}
                />
              )}
              {unclearPct > 0 && (
                <div
                  className="bg-amber-400 h-full transition-all"
                  style={{ width: `${unclearPct}%` }}
                  title={`Unclear: ${metrics.unclearCount}`}
                />
              )}
              {missingPct > 0 && (
                <div
                  className="bg-rose-500 h-full transition-all"
                  style={{ width: `${missingPct}%` }}
                  title={`Missing: ${metrics.missingCount}`}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/30 flex items-center justify-between">
                <span className="font-bold text-[#071A33]">Confirmed</span>
                <span className="font-extrabold text-[#0b7a65]">
                  {metrics.confirmedCount} ({confirmedPct}%)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                <span className="font-bold text-amber-900">Unclear</span>
                <span className="font-extrabold text-amber-700">
                  {metrics.unclearCount} ({unclearPct}%)
                </span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between">
                <span className="font-bold text-rose-900">Missing</span>
                <span className="font-extrabold text-rose-700">
                  {metrics.missingCount} ({missingPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="s2s-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase text-slate-400">
                Project Readiness Status
              </div>
              <div
                className={`mt-1 text-xl font-extrabold flex items-center gap-2 ${
                  metrics.pendingClarifications === 0 &&
                  metrics.unresolvedConflicts === 0 &&
                  metrics.missingCount === 0
                    ? 'text-[#10B99A]'
                    : 'text-amber-600'
                }`}
              >
                {metrics.pendingClarifications === 0 &&
                metrics.unresolvedConflicts === 0 &&
                metrics.missingCount === 0 ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
                {metrics.statusLabel}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Answer pending clarifications and confirm missing items to unlock full developer handoff readiness.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setPage('clarifications')}
                className="btn-primary px-4 py-2.5 rounded-xl text-xs font-bold"
              >
                Resolve Pending Items
              </button>
              <button
                onClick={() => setPage('blueprint')}
                className="btn-teal px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              >
                Open Visual Blueprint
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Multilingual Support */}
      {tab === 'multilingual' && (
        <div className="s2s-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#071A33]">
                Multilingual Requirement Normalization
              </h2>
              <p className="text-xs text-slate-500">
                Preferred Project Language: <strong>{activeProject.preferredLanguage}</strong>. Preview how regional inputs map into standardized English specifications.
              </p>
            </div>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as typeof selectedLang)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
            >
              {MULTILINGUAL_SAMPLES.map((s) => (
                <option key={s.language} value={s.language}>
                  {s.language}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200">
              <div className="text-[11px] font-bold uppercase text-slate-400 mb-1">
                Original Client Input ({langSample.language})
              </div>
              <p className="text-sm font-semibold text-[#071A33]">{langSample.original}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/30">
              <div className="text-[11px] font-bold uppercase text-[#0b7a65] mb-1">
                Structured English Specification
              </div>
              <p className="text-sm font-bold text-[#071A33]">{langSample.translated}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
