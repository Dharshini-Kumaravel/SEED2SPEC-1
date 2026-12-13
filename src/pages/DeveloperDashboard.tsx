import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutTemplate,
  MessageSquare,
  Send,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DeveloperDashboard: React.FC<{
  view: 'overview' | 'projects' | 'requirements' | 'ask';
}> = ({ view }) => {
  const {
    user,
    activeProject,
    projects,
    setActiveProjectId,
    setPage,
    createMessageThread,
    activities,
  } = useApp();
  const [subject, setSubject] = useState('');
  const [reqTitle, setReqTitle] = useState(activeProject?.requirements[0]?.title || 'General');
  const [questionText, setQuestionText] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
        <h2 className="text-lg font-bold text-[#071A33]">No Assigned Projects Yet</h2>
        <p className="text-sm text-slate-600">
          Once a client shares a project brief or you join via Team & Invitations, it will appear here.
        </p>
        <button
          onClick={() => setPage('connections')}
          className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
        >
          Join with Project Code
        </button>
      </div>
    );
  }

  const completedTasks = activeProject.tasks.filter((t) => t.status === 'Completed').length;
  const devProgress = Math.round(
    (completedTasks / Math.max(activeProject.tasks.length, 1)) * 100
  );
  const pendingClientResponses = activeProject.messages.filter(
    (m) => m.status === 'pending'
  ).length;

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !questionText.trim()) return;
    createMessageThread(subject.trim(), reqTitle, questionText.trim());
    setSubject('');
    setQuestionText('');
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3500);
  };

  if (view === 'ask') {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Ask Client for Clarification</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Raise a requirement-linked question for <strong>{activeProject.title}</strong>. The client is notified immediately.
          </p>
        </div>

        <form onSubmit={handleAskSubmit} className="s2s-card rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#071A33] mb-1">
              Linked Requirement
            </label>
            <select
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
            >
              {activeProject.requirements.map((r) => (
                <option key={r.id} value={r.title}>
                  {r.title} ({r.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#071A33] mb-1">Subject *</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Cancellation policy or API rate limits"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#071A33] mb-1">Question *</label>
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Write your specific technical or product question for the client..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
            />
          </div>
          {sentSuccess && (
            <div className="p-3 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/30 text-xs font-bold text-[#0b7a65]">
              ✓ Question sent to client! Track replies in Messages.
            </div>
          )}
          <button
            type="submit"
            className="btn-teal inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
          >
            <Send className="w-4 h-4" />
            Send Clarification Request
          </button>
        </form>
      </div>
    );
  }

  if (view === 'requirements') {
    const approved = activeProject.requirements.filter((r) => r.status === 'confirmed');
    const pending = activeProject.requirements.filter((r) => r.status !== 'confirmed');

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#071A33]">Project Requirements</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Validated specification breakdown for <strong>{activeProject.title}</strong>.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage('blueprint')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EAF3FA] text-[#176DB2] text-xs font-bold border border-[#176DB2]/25"
            >
              <LayoutTemplate className="w-4 h-4" />
              Visual Blueprint
            </button>
            <button
              onClick={() => setPage('dev-ask')}
              className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
            >
              <HelpCircle className="w-4 h-4" />
              Ask Client
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="s2s-card rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-sm text-[#0b7a65] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#10B99A]" />
              Approved Requirements ({approved.length})
            </h2>
            {approved.length === 0 ? (
              <p className="text-xs text-slate-500">No approved requirements yet.</p>
            ) : (
              approved.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-[#E8F8F4]/70 border border-[#10B99A]/30"
                >
                  <div className="text-xs font-bold text-[#071A33]">{r.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{r.explanation}</div>
                </div>
              ))
            )}
          </div>

          <div className="s2s-card rounded-2xl p-5 space-y-3">
            <h2 className="font-bold text-sm text-amber-800 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-600" />
              Pending / Unconfirmed ({pending.length})
            </h2>
            {pending.length === 0 ? (
              <p className="text-xs text-[#0b7a65]">All requirements are confirmed!</p>
            ) : (
              pending.map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#071A33]">{r.title}</div>
                    <span className="text-[10px] font-bold uppercase text-amber-800">
                      {r.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{r.explanation}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'projects') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#071A33]">Developer Projects</h1>
            <p className="text-sm text-slate-600">
              Review shared specifications, visual blueprints, and update build milestones.
            </p>
          </div>
          <button
            onClick={() => setPage('connections')}
            className="btn-primary px-4 py-2 rounded-xl text-xs font-bold"
          >
            Invite Client / Join Code
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => setActiveProjectId(p.id)}
              className={`s2s-card rounded-2xl p-6 space-y-3 cursor-pointer ${
                p.id === activeProject.id ? 'ring-2 ring-[#10B99A]' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#176DB2] bg-[#EAF3FA] px-2.5 py-0.5 rounded-full">
                      {p.category}
                    </span>
                    <span className="text-xs font-semibold text-[#0b7a65] bg-[#E8F8F4] px-2.5 py-0.5 rounded-full">
                      {p.brief.approvalStatus}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#071A33] mt-1.5">{p.title}</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProjectId(p.id);
                      setPage('blueprint');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#EAF3FA] text-[#176DB2] text-xs font-bold hover:bg-[#dcecf8]"
                  >
                    Visual Blueprint
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProjectId(p.id);
                      setPage('dev-requirements');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold hover:border-[#176DB2]"
                  >
                    Requirements
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProjectId(p.id);
                      setPage('dev-tasks');
                    }}
                    className="btn-teal px-3 py-1.5 rounded-xl text-xs font-bold"
                  >
                    Update Tasks
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-600">{p.brief.overview}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Developer Overview
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#071A33]">
          Welcome, {user?.name}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Developer Workspace • Inspect visual blueprints, confirm requirements, update tasks, and resolve client questions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Assigned Projects</span>
            <FolderKanban className="w-4 h-4 text-[#176DB2]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">{projects.length}</div>
        </div>
        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Pending Client Replies</span>
            <MessageSquare className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">
            {pendingClientResponses}
          </div>
        </div>
        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Completed Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-[#10B99A]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">
            {completedTasks} / {activeProject.tasks.length}
          </div>
        </div>
        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Overall Dev Progress</span>
            <TrendingUp className="w-4 h-4 text-[#10B99A]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#10B99A]">{devProgress}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="s2s-card rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-base text-[#071A33]">Quick Developer Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setPage('dev-tasks')}
              className="p-4 rounded-xl bg-[#E8F8F4] border border-[#10B99A]/30 text-left hover:bg-[#daf3ec] transition"
            >
              <div className="text-sm font-bold text-[#071A33]">Update Task Progress</div>
              <div className="text-xs text-[#0b7a65] mt-1">Syncs live to Client Overview</div>
            </button>
            <button
              onClick={() => setPage('dev-ask')}
              className="p-4 rounded-xl bg-[#EAF3FA] border border-[#176DB2]/30 text-left hover:bg-[#dcecf8] transition"
            >
              <div className="text-sm font-bold text-[#071A33]">Ask Client a Question</div>
              <div className="text-xs text-[#176DB2] mt-1">Link doubt to a requirement</div>
            </button>
            <button
              onClick={() => setPage('blueprint')}
              className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200 text-left hover:border-[#176DB2] transition"
            >
              <div className="text-sm font-bold text-[#071A33] flex items-center gap-1.5">
                <LayoutTemplate className="w-4 h-4 text-[#176DB2]" />
                Inspect Visual Blueprint
              </div>
              <div className="text-xs text-slate-500 mt-1">Screens, roles & architecture</div>
            </button>
            <button
              onClick={() => setPage('dev-requirements')}
              className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200 text-left hover:border-[#10B99A] transition"
            >
              <div className="text-sm font-bold text-[#071A33] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#10B99A]" />
                Review Requirements
              </div>
              <div className="text-xs text-slate-500 mt-1">Confirmed vs pending scope</div>
            </button>
          </div>
        </div>

        <div className="s2s-card rounded-2xl p-6 space-y-3">
          <h2 className="font-bold text-base text-[#071A33]">Recent Workspace Activity</h2>
          {activities.length === 0 ? (
            <p className="text-xs text-slate-400">No activity recorded yet.</p>
          ) : (
            activities.slice(0, 5).map((a) => (
              <div key={a.id} className="text-xs flex items-start gap-2.5">
                <div className="w-2 h-2 rounded-full bg-[#10B99A] mt-1.5 shrink-0" />
                <div>
                  <span className="font-bold text-[#071A33]">{a.actor}</span>{' '}
                  <span className="text-slate-600">{a.action}</span>
                  <div className="text-[10px] text-slate-400">{a.timestamp}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
