import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCircle2,
  FileText,
  FolderKanban,
  LayoutTemplate,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateProjectReadiness } from '../data/mockData';

export const ClientOverview: React.FC = () => {
  const {
    user,
    projects,
    activeProject,
    setActiveProjectId,
    setPage,
    currentPage,
    activities,
    notifications,
    loadDemoProject,
  } = useApp();

  if (!activeProject) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">
            Welcome, {user?.name || 'Founder'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Start by describing your product idea so SEED2SPEC can extract requirements, clarify gaps, and build a Visual Project Blueprint.
          </p>
        </div>

        <div className="s2s-card rounded-2xl p-8 sm:p-10 max-w-2xl space-y-5 bg-blueprint-grid">
          <div className="w-12 h-12 rounded-2xl bg-[#071A33] text-[#10B99A] flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#071A33]">No Projects in Workspace Yet</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use <strong>Guided Idea Discovery</strong> to explore concepts or <strong>Submit My Project Idea</strong> to run AI Requirement Analysis and generate your Visual Blueprint.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setPage('discover')}
              className="btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
            >
              <PlusCircle className="w-4 h-4" />
              Create Your First Project
            </button>
            <button
              onClick={loadDemoProject}
              className="px-5 py-3 rounded-xl bg-white border border-slate-200 text-[#071A33] text-sm font-semibold hover:border-[#176DB2] hover:bg-[#EAF3FA]/50 transition"
            >
              Load Sample Project
            </button>
          </div>
        </div>
      </div>
    );
  }

  const readiness = calculateProjectReadiness(activeProject);
  const completedTasks = activeProject.tasks.filter((t) => t.status === 'Completed').length;
  const devProgress = Math.round(
    (completedTasks / Math.max(activeProject.tasks.length, 1)) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">
            {currentPage === 'projects'
              ? 'Your Projects'
              : `Welcome back, ${user?.name || 'Founder'}`}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {currentPage === 'projects'
              ? 'Select an active project to inspect requirements, visual blueprints, briefs, and developer progress.'
              : 'Monitor specification readiness, resolve clarifications, preview visual blueprints, and track delivery.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setPage('blueprint')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/25 text-xs font-bold hover:bg-[#dcecf8] transition"
          >
            <LayoutTemplate className="w-4 h-4" />
            Visual Blueprint
          </button>
          <button
            onClick={() => setPage('discover')}
            className="btn-teal inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Projects</span>
            <FolderKanban className="w-4 h-4 text-[#176DB2]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">{projects.length}</div>
          <div className="mt-1 text-xs text-slate-500">Active workspace</div>
        </div>

        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Specification Readiness</span>
            <Sparkles className="w-4 h-4 text-[#10B99A]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">{readiness.overallScore}%</div>
          <div className="mt-1 text-xs text-[#0b7a65] font-medium">
            {readiness.confirmedCount} of {readiness.totalReqs} requirements confirmed
          </div>
        </div>

        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Pending Clarifications</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">
            {readiness.pendingClarifications}
          </div>
          <button
            onClick={() => setPage('clarifications')}
            className="mt-1 text-xs font-bold text-[#176DB2] hover:underline"
          >
            Answer questions →
          </button>
        </div>

        <div className="s2s-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Development Progress</span>
            <TrendingUp className="w-4 h-4 text-[#10B99A]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#071A33]">{devProgress}%</div>
          <div className="mt-1 text-xs text-slate-500">
            {completedTasks} of {activeProject.tasks.length} tasks done
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Cards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#071A33]">Active Projects</h2>
            {currentPage !== 'projects' && (
              <button
                onClick={() => setPage('projects')}
                className="text-xs font-bold text-[#176DB2] hover:underline"
              >
                Manage All
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            {projects.map((proj) => {
              const pReady = calculateProjectReadiness(proj);
              const pTasksDone = proj.tasks.filter((t) => t.status === 'Completed').length;
              const pDev = Math.round((pTasksDone / Math.max(proj.tasks.length, 1)) * 100);
              const isSelected = proj.id === activeProject.id;

              return (
                <div
                  key={proj.id}
                  onClick={() => setActiveProjectId(proj.id)}
                  className={`s2s-card rounded-2xl p-5 cursor-pointer transition ${
                    isSelected
                      ? 'ring-2 ring-[#10B99A] border-[#10B99A]'
                      : 'hover:border-[#176DB2]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EAF3FA] text-[#176DB2]">
                          {proj.category}
                        </span>
                        {proj.projectCode && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#F5F8FA] text-slate-600 border border-slate-200">
                            {proj.projectCode}
                          </span>
                        )}
                        {proj.blueprint && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8F4] text-[#0b7a65]">
                            Blueprint Ready
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#071A33] pt-0.5">{proj.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{proj.rawRequest}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProjectId(proj.id);
                          setPage('blueprint');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E8F8F4] text-[#0b7a65] text-xs font-bold hover:bg-[#d7f3ec] transition"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        Blueprint
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProjectId(proj.id);
                          setPage('analysis');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#071A33] text-white text-xs font-semibold hover:bg-[#0d2a50] transition"
                      >
                        Analysis
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500">Spec Readiness Score</span>
                        <span className="font-bold text-[#176DB2]">{pReady.overallScore}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#176DB2] rounded-full transition-all"
                          style={{ width: `${pReady.overallScore}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500">Developer Build Progress</span>
                        <span className="font-bold text-[#10B99A]">{pDev}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#10B99A] rounded-full transition-all"
                          style={{ width: `${pDev}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notifications, Quick Actions & Recent Activity */}
        <div className="space-y-5">
          <div className="s2s-card rounded-2xl p-5 space-y-3 bg-[#071A33] text-white">
            <div className="text-xs font-bold uppercase tracking-wider text-[#10B99A]">
              Next Recommended Step
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {readiness.pendingClarifications > 0
                ? `Answer ${readiness.pendingClarifications} pending AI clarification(s), then generate your Visual Project Blueprint.`
                : !activeProject.blueprint
                ? 'Your requirements are ready—generate a Visual Project Blueprint to preview roles, screens, and architecture.'
                : 'Review your Visual Project Blueprint and share the approved 12-section Project Brief with your developer.'}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setPage(
                    readiness.pendingClarifications > 0
                      ? 'clarifications'
                      : !activeProject.blueprint
                      ? 'blueprint'
                      : 'brief'
                  )
                }
                className="btn-teal px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
              >
                {readiness.pendingClarifications > 0
                  ? 'Answer Clarifications'
                  : !activeProject.blueprint
                  ? 'Generate Blueprint'
                  : 'Open Project Brief'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPage('brief')}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" />
                Brief
              </button>
            </div>
          </div>

          <div className="s2s-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-[#071A33] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#176DB2]" />
                Notifications
              </h3>
              <button
                onClick={() => setPage('notifications')}
                className="text-xs text-[#176DB2] font-semibold hover:underline"
              >
                See all
              </button>
            </div>
            <div className="space-y-2.5">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-400">No notifications yet.</p>
              ) : (
                notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-[#F5F8FA] border border-slate-200/70">
                    <div className="text-xs font-bold text-[#071A33]">{n.title}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{n.description}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{n.timestamp}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="s2s-card rounded-2xl p-5">
            <h3 className="font-bold text-sm text-[#071A33] flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-[#10B99A]" />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400">No activity recorded yet.</p>
              ) : (
                activities.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5 text-xs">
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
      </div>
    </div>
  );
};
