import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Globe,
  HelpCircle,
  Layers,
  LayoutTemplate,
  Lock,
  Maximize2,
  Monitor,
  Network,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Workflow,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateProjectReadiness } from '../data/mockData';
import type {
  BlueprintArchNode,
  BlueprintJourneyStep,
  BlueprintScreen,
  BlueprintSource,
} from '../types';

type BlueprintSection =
  | 'all'
  | 'overview'
  | 'roles'
  | 'journey'
  | 'screens'
  | 'architecture'
  | 'features'
  | 'outcome';

const SourceBadge: React.FC<{ source: BlueprintSource }> = ({ source }) =>
  source === 'confirmed' ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30">
      <CheckCircle2 className="w-3 h-3 text-[#10B99A]" />
      Confirmed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/30">
      <Sparkles className="w-3 h-3 text-[#176DB2]" />
      AI-Proposed
    </span>
  );

const WireframeMockup: React.FC<{
  screen: BlueprintScreen;
  projectTitle: string;
  deviceMode: 'desktop' | 'mobile';
}> = ({ screen, projectTitle, deviceMode }) => {
  const isMobile = deviceMode === 'mobile';
  return (
    <div
      className={`rounded-2xl border-2 border-[#071A33] bg-white overflow-hidden shadow-md mx-auto transition-all ${
        isMobile ? 'w-64' : 'w-full'
      }`}
    >
      {/* Mockup Chrome */}
      <div className="bg-[#071A33] text-white px-3.5 py-2 flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-1.5 truncate">
          <span className="w-2 h-2 rounded-full bg-[#10B99A]" />
          <span className="font-semibold truncate">{projectTitle}</span>
        </div>
        <span className="text-slate-300 uppercase tracking-wider text-[9px]">
          {screen.role}
        </span>
      </div>

      {/* Screen Body by Layout Type */}
      <div className="p-3.5 space-y-3 bg-[#F5F8FA]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#176DB2]">
              {screen.layoutType} screen
            </div>
            <div className="text-xs font-bold text-[#071A33]">{screen.name}</div>
          </div>
          <SourceBadge source={screen.source} />
        </div>

        {screen.layoutType === 'auth' && (
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="h-2.5 w-24 rounded bg-[#071A33]/80" />
            <div className="h-7 rounded-lg bg-[#F5F8FA] border border-slate-200 px-2 flex items-center text-[10px] text-slate-400">
              {screen.keyElements[1] || 'Email / Phone'}
            </div>
            <div className="h-7 rounded-lg bg-[#F5F8FA] border border-slate-200 px-2 flex items-center text-[10px] text-slate-400">
              ••••••••
            </div>
            <div className="h-7 rounded-lg bg-[#10B99A] text-white text-[10px] font-bold flex items-center justify-center">
              {screen.actions[0] || 'Continue'}
            </div>
          </div>
        )}

        {(screen.layoutType === 'feed' || screen.layoutType === 'dashboard') && (
          <div className="space-y-2">
            <div className="bg-white rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px] text-slate-400 flex items-center justify-between">
              <span>{screen.keyElements[0] || 'Search & filter...'}</span>
              <span className="px-1.5 py-0.5 rounded bg-[#EAF3FA] text-[#176DB2] font-semibold">
                Filter
              </span>
            </div>
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
              {screen.keyElements.slice(0, 4).map((el) => (
                <div key={el} className="bg-white rounded-lg border border-slate-200 p-2">
                  <div className="w-5 h-5 rounded bg-[#E8F8F4] text-[#10B99A] flex items-center justify-center mb-1">
                    <Layers className="w-3 h-3" />
                  </div>
                  <div className="text-[10px] font-semibold text-[#071A33] line-clamp-2">{el}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(screen.layoutType === 'detail' || screen.layoutType === 'workflow') && (
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#071A33]">Active Step</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#E8F8F4] text-[#10B99A]">
                In Progress
              </span>
            </div>
            <div className="space-y-1.5">
              {screen.keyElements.slice(0, 3).map((el, i) => (
                <div key={el} className="flex items-center gap-2 text-[10px] text-[#071A33]">
                  <span className="w-4 h-4 rounded-full bg-[#EAF3FA] text-[#176DB2] font-bold flex items-center justify-center text-[9px]">
                    {i + 1}
                  </span>
                  <span className="truncate">{el}</span>
                </div>
              ))}
            </div>
            <div className="pt-1 flex gap-1.5">
              {screen.actions.slice(0, 2).map((act, idx) => (
                <span
                  key={act}
                  className={`flex-1 py-1.5 rounded-lg text-center text-[10px] font-bold ${
                    idx === 0
                      ? 'bg-[#176DB2] text-white'
                      : 'bg-slate-100 text-[#071A33]'
                  }`}
                >
                  {act}
                </span>
              ))}
            </div>
          </div>
        )}

        {screen.layoutType === 'checkout' && (
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="flex justify-between text-[10px] font-semibold text-[#071A33] border-b border-slate-100 pb-1.5">
              <span>{screen.keyElements[0] || 'Summary'}</span>
              <span className="text-[#10B99A]">Verified</span>
            </div>
            <div className="p-2 rounded-lg bg-[#EAF3FA]/60 border border-[#176DB2]/20 text-[10px] text-[#071A33]">
              {screen.keyElements[1] || 'Selected Payment Method'}
            </div>
            <div className="h-7 rounded-lg bg-[#10B99A] text-white text-[10px] font-bold flex items-center justify-center">
              {screen.actions[0] || 'Confirm & Pay'}
            </div>
          </div>
        )}

        {(screen.layoutType === 'admin' || screen.layoutType === 'profile') && (
          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <div className="p-2 rounded-lg bg-[#EAF3FA] text-[10px]">
                <div className="text-slate-500 text-[9px]">Active Items</div>
                <div className="font-bold text-[#071A33]">Live Queue</div>
              </div>
              <div className="p-2 rounded-lg bg-[#E8F8F4] text-[10px]">
                <div className="text-slate-500 text-[9px]">Status</div>
                <div className="font-bold text-[#10B99A]">Operational</div>
              </div>
            </div>
            <div className="space-y-1">
              {screen.keyElements.slice(0, 3).map((el) => (
                <div
                  key={el}
                  className="px-2 py-1 rounded bg-[#F5F8FA] border border-slate-200/70 text-[10px] text-[#071A33] truncate"
                >
                  • {el}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const VisualBlueprintPage: React.FC = () => {
  const { activeProject, generateProjectBlueprint, setPage } = useApp();
  const [activeSection, setActiveSection] = useState<BlueprintSection>('all');
  const [generating, setGenerating] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedStep, setSelectedStep] = useState<BlueprintJourneyStep | null>(null);
  const [selectedScreen, setSelectedScreen] = useState<BlueprintScreen | null>(null);
  const [selectedArchNode, setSelectedArchNode] = useState<BlueprintArchNode | null>(null);

  if (!activeProject) {
    return (
      <div className="s2s-card rounded-2xl p-10 text-center max-w-xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EAF3FA] text-[#176DB2] flex items-center justify-center mx-auto">
          <LayoutTemplate className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-[#071A33]">No Active Project Selected</h2>
        <p className="text-sm text-slate-600">
          Create or select a project first so SEED2SPEC can generate its Visual Project Blueprint.
        </p>
        <button
          onClick={() => setPage('discover')}
          className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          Create a Project
        </button>
      </div>
    );
  }

  const readiness = calculateProjectReadiness(activeProject);
  const currentScopeCount =
    readiness.confirmedCount +
    activeProject.recommendations.filter((r) => r.status === 'accepted' || r.status === 'modified')
      .length;
  const blueprint = activeProject.blueprint;
  const isStale = Boolean(blueprint && blueprint.scopeSnapshotCount !== currentScopeCount);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const bp = await generateProjectBlueprint(activeProject.id);
      if (bp) {
        setSelectedStep(bp.userJourney[0] || null);
        setSelectedScreen(bp.screens[0] || null);
        setSelectedArchNode(bp.architecture.nodes[0] || null);
      }
    } finally {
      setGenerating(false);
    }
  };

  const layerIcon = (layer: BlueprintArchNode['layer']) => {
    if (layer === 'client') return Smartphone;
    if (layer === 'auth') return Lock;
    if (layer === 'api') return Cpu;
    if (layer === 'data') return Database;
    if (layer === 'integrations') return Globe;
    return Sparkles;
  };

  const sectionVisible = (sec: BlueprintSection) => activeSection === 'all' || activeSection === sec;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="s2s-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E8F8F4] text-[#0b7a65] border border-[#10B99A]/30">
              Visual Project Blueprint
            </span>
            {blueprint && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF3FA] text-[#176DB2]">
                Engine: {blueprint.aiMode === 'gemini-live' ? 'Gemini AI' : 'Smart Specification Engine'}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F5F8FA] text-[#071A33] border border-slate-200">
              Readiness: {readiness.overallScore}%
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">{activeProject.title}</h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Visual representation of how your finished product will work—dynamically synthesized from confirmed requirements, clarifications, and accepted recommendations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {readiness.pendingClarifications > 0 && (
            <button
              onClick={() => setPage('clarifications')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition"
            >
              <HelpCircle className="w-4 h-4 text-amber-600" />
              {readiness.pendingClarifications} Pending Clarifications
            </button>
          )}
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating
              ? 'Synthesizing Blueprint...'
              : blueprint
              ? 'Regenerate Blueprint'
              : 'Generate Visual Blueprint'}
          </button>
          {blueprint && (
            <button
              onClick={() => setPage('brief')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#071A33] text-xs font-semibold hover:border-[#176DB2] hover:bg-[#EAF3FA]/50 transition"
            >
              <FileText className="w-4 h-4 text-[#176DB2]" />
              Open Project Brief
            </button>
          )}
        </div>
      </div>

      {/* Sync Alert if requirements changed after generation */}
      {isStale && (
        <div className="p-4 rounded-xl bg-[#EAF3FA] border border-[#176DB2]/30 flex flex-wrap items-center justify-between gap-3 text-xs text-[#071A33]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#176DB2] shrink-0" />
            <span>
              <strong>Scope Updated:</strong> You have confirmed or accepted new requirements since this blueprint was generated. Regenerate to keep diagrams synchronized.
            </span>
          </div>
          <button
            onClick={handleGenerate}
            className="px-3.5 py-1.5 rounded-lg bg-[#176DB2] text-white font-semibold hover:bg-[#135c98]"
          >
            Sync Blueprint Now
          </button>
        </div>
      )}

      {/* Empty State before first generation */}
      {!blueprint ? (
        <div className="s2s-card rounded-2xl p-8 sm:p-12 text-center space-y-5 bg-blueprint-grid">
          <div className="w-14 h-14 rounded-2xl bg-[#071A33] text-[#10B99A] flex items-center justify-center mx-auto shadow-md">
            <LayoutTemplate className="w-7 h-7" />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-xl font-extrabold text-[#071A33]">
              Ready to Visualize "{activeProject.title}"
            </h2>
            <p className="text-sm text-slate-600">
              SEED2SPEC will generate your dynamic <strong>User Roles</strong>,{' '}
              <strong>User Journey Flowchart</strong>, <strong>Application Screen Previews</strong>,{' '}
              <strong>System Architecture</strong>, <strong>Feature Interaction Map</strong>, and{' '}
              <strong>Final Expected Product Summary</strong> based on your {readiness.confirmedCount} confirmed requirements.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="btn-teal inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? 'Generating Visual Blueprint...' : 'Generate Visual Project Blueprint'}
            </button>
            <button
              onClick={() => setPage('clarifications')}
              className="px-5 py-3 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-[#071A33] hover:bg-slate-50"
            >
              Review Clarifications First ({readiness.pendingClarifications})
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Section Navigator & Zoom Toolbar */}
          <div className="s2s-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Sections' },
                  { id: 'overview', label: 'A. Overview' },
                  { id: 'roles', label: 'B. User Roles' },
                  { id: 'journey', label: 'C. User Journey' },
                  { id: 'screens', label: 'D. Screen Previews' },
                  { id: 'architecture', label: 'E. Architecture' },
                  { id: 'features', label: 'F. Feature Map' },
                  { id: 'outcome', label: 'G. Final Product' },
                ] as { id: BlueprintSection; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    activeSection === tab.id
                      ? 'bg-[#071A33] text-white'
                      : 'text-slate-600 hover:bg-[#EAF3FA] hover:text-[#176DB2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-[#F5F8FA] border border-slate-200 rounded-xl px-2 py-1">
              <button
                onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg hover:bg-white text-[#071A33]"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-bold text-[#071A33] w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg hover:bg-white text-[#071A33]"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="p-1.5 rounded-lg hover:bg-white text-[#176DB2]"
                title="Reset Zoom"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* A. Project Overview */}
          {sectionVisible('overview') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#071A33] text-white text-xs font-extrabold flex items-center justify-center">
                    A
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">Project Overview</h2>
                </div>
                <span className="text-xs text-slate-500">
                  Generated {new Date(blueprint.generatedAt).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200/80">
                  <div className="text-[11px] font-bold uppercase text-slate-400">Project Name</div>
                  <div className="text-sm font-bold text-[#071A33] mt-1">
                    {blueprint.overview.projectName}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#E8F8F4]/70 border border-[#10B99A]/25">
                  <div className="text-[11px] font-bold uppercase text-[#0b7a65]">Main Objective</div>
                  <div className="text-sm font-semibold text-[#071A33] mt-1">
                    {blueprint.overview.objective}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#EAF3FA]/70 border border-[#176DB2]/25">
                  <div className="text-[11px] font-bold uppercase text-[#176DB2]">Target Audience</div>
                  <div className="text-sm font-semibold text-[#071A33] mt-1">
                    {blueprint.overview.targetAudience}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200/80">
                  <div className="text-[11px] font-bold uppercase text-slate-400">Scope Snapshot</div>
                  <div className="text-xs font-medium text-[#071A33] mt-1">
                    {blueprint.overview.scopeSummary}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
                <strong className="text-[#071A33]">Main Purpose: </strong>
                {blueprint.overview.mainPurpose}
              </div>
            </section>
          )}

          {/* B. User Roles */}
          {sectionVisible('roles') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#10B99A] text-[#071A33] text-xs font-extrabold flex items-center justify-center">
                    B
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">Identified User Roles</h2>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {blueprint.userRoles.length} Role(s) Relevant to Project
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {blueprint.userRoles.map((roleItem) => (
                  <div
                    key={roleItem.id}
                    className="rounded-xl border border-slate-200 bg-[#F5F8FA]/60 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-[#071A33] text-[#10B99A] flex items-center justify-center shrink-0">
                          <Users className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#071A33]">{roleItem.name}</h3>
                          <p className="text-[11px] text-slate-500">{roleItem.description}</p>
                        </div>
                      </div>
                      <SourceBadge source={roleItem.source} />
                    </div>
                    <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Capabilities & Actions
                      </div>
                      {roleItem.permissions.map((perm) => (
                        <div key={perm} className="flex items-start gap-1.5 text-xs text-[#071A33]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B99A] shrink-0 mt-0.5" />
                          <span>{perm}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* C. User Journey Flowchart */}
          {sectionVisible('journey') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#176DB2] text-white text-xs font-extrabold flex items-center justify-center">
                    C
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">
                    Interactive User Journey Flowchart
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  Click any step to inspect actor, trigger, and linked screen
                </span>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                <div className="xl:col-span-8 bg-blueprint-grid rounded-2xl border border-slate-200 p-5 overflow-x-auto">
                  <div
                    className="flex flex-col items-center space-y-2 origin-top transition-transform"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    {blueprint.userJourney.map((step, index) => {
                      const active = selectedStep?.id === step.id;
                      return (
                        <React.Fragment key={step.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStep(step);
                              const linked = blueprint.screens.find((s) => s.id === step.screenId);
                              if (linked) setSelectedScreen(linked);
                            }}
                            className={`w-full max-w-md text-left rounded-xl border p-4 bg-white transition shadow-xs ${
                              active
                                ? 'border-[#10B99A] ring-2 ring-[#10B99A]/30'
                                : 'border-slate-200 hover:border-[#176DB2]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full bg-[#071A33] text-white text-xs font-bold flex items-center justify-center">
                                  {step.stepNumber}
                                </span>
                                <span className="text-[11px] font-bold text-[#176DB2] uppercase">
                                  {step.actor}
                                </span>
                              </div>
                              <SourceBadge source={step.source} />
                            </div>
                            <div className="text-sm font-bold text-[#071A33]">{step.title}</div>
                            <p className="text-xs text-slate-600 mt-1">{step.description}</p>
                          </button>
                          {index < blueprint.userJourney.length - 1 && (
                            <div className="flex flex-col items-center py-0.5">
                              {step.conditionLabel && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAF3FA] text-[#176DB2] border border-[#176DB2]/20 mb-0.5">
                                  {step.conditionLabel}
                                </span>
                              )}
                              <ArrowDown className="w-4 h-4 text-[#176DB2]" />
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Step Inspector */}
                <div className="xl:col-span-4 rounded-2xl border border-slate-200 bg-[#F5F8FA] p-5 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#176DB2]">
                    <Workflow className="w-4 h-4" />
                    Step Inspector
                  </div>
                  {(selectedStep || blueprint.userJourney[0]) ? (
                    (() => {
                      const current = selectedStep || blueprint.userJourney[0];
                      const linkedScr = blueprint.screens.find((s) => s.id === current.screenId);
                      return (
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#071A33]">
                              Step {current.stepNumber}
                            </span>
                            <SourceBadge source={current.source} />
                          </div>
                          <h3 className="text-base font-bold text-[#071A33]">{current.title}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {current.description}
                          </p>
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                            <div>
                              <span className="text-slate-400">Actor:</span>{' '}
                              <strong className="text-[#071A33]">{current.actor}</strong>
                            </div>
                            {current.conditionLabel && (
                              <div>
                                <span className="text-slate-400">Transition:</span>{' '}
                                <strong className="text-[#176DB2]">{current.conditionLabel}</strong>
                              </div>
                            )}
                            {linkedScr && (
                              <div>
                                <span className="text-slate-400">Linked Screen:</span>{' '}
                                <strong className="text-[#10B99A]">{linkedScr.name}</strong>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : null}
                </div>
              </div>
            </section>
          )}

          {/* D. Application Screen Previews */}
          {sectionVisible('screens') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#071A33] text-white text-xs font-extrabold flex items-center justify-center">
                    D
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">
                    Application Screen Previews ({blueprint.screens.length} Screens)
                  </h2>
                </div>

                <div className="inline-flex p-1 rounded-xl bg-[#F5F8FA] border border-slate-200">
                  <button
                    onClick={() => setDeviceMode('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                      deviceMode === 'desktop' ? 'bg-[#071A33] text-white' : 'text-slate-600'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Web Frame
                  </button>
                  <button
                    onClick={() => setDeviceMode('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                      deviceMode === 'mobile' ? 'bg-[#071A33] text-white' : 'text-slate-600'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Mobile Frame
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {blueprint.screens.map((scr) => {
                  const isSelected = (selectedScreen?.id || blueprint.screens[0]?.id) === scr.id;
                  return (
                    <div
                      key={scr.id}
                      onClick={() => setSelectedScreen(scr)}
                      className={`rounded-2xl border p-4 space-y-3 cursor-pointer transition ${
                        isSelected
                          ? 'border-[#10B99A] bg-[#E8F8F4]/30 ring-2 ring-[#10B99A]/25'
                          : 'border-slate-200 bg-white hover:border-[#176DB2]'
                      }`}
                    >
                      <WireframeMockup
                        screen={scr}
                        projectTitle={activeProject.title}
                        deviceMode={deviceMode}
                      />
                      <div className="space-y-1.5 px-1">
                        <p className="text-xs text-slate-600">{scr.purpose}</p>
                        {scr.linkedRequirements.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {scr.linkedRequirements.map((req) => (
                              <span
                                key={req}
                                className="px-2 py-0.5 rounded-md bg-[#EAF3FA] text-[#176DB2] text-[10px] font-semibold"
                              >
                                {req}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* E. System Architecture */}
          {sectionVisible('architecture') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#10B99A] text-[#071A33] text-xs font-extrabold flex items-center justify-center">
                    E
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">System Architecture</h2>
                </div>
                <span className="text-xs font-semibold text-[#176DB2]">
                  Confirmed preferences vs AI-proposed stack
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#EAF3FA] border border-[#176DB2]/25 text-xs text-[#071A33]">
                <strong>Technical Transparency:</strong> {blueprint.architecture.techAssumptionsNote}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 bg-blueprint-grid rounded-2xl border border-slate-200 p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {blueprint.architecture.nodes.map((node) => {
                      const Icon = layerIcon(node.layer);
                      const active = (selectedArchNode?.id || blueprint.architecture.nodes[0]?.id) === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedArchNode(node)}
                          className={`text-left rounded-xl border p-4 bg-white transition ${
                            active
                              ? 'border-[#176DB2] ring-2 ring-[#176DB2]/25'
                              : 'border-slate-200 hover:border-[#10B99A]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-[#071A33] text-[#10B99A] flex items-center justify-center">
                              <Icon className="w-4 h-4" />
                            </div>
                            <SourceBadge source={node.source} />
                          </div>
                          <div className="text-sm font-bold text-[#071A33]">{node.title}</div>
                          <div className="text-[11px] text-[#176DB2] font-semibold mt-0.5">
                            {node.subtitle}
                          </div>
                          {node.techStack && (
                            <div className="mt-2 px-2 py-1 rounded-md bg-[#F5F8FA] text-[10px] font-mono text-slate-600">
                              {node.techStack}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Connections Bar */}
                  <div className="pt-2 border-t border-slate-200/80">
                    <div className="text-[10px] font-bold uppercase text-slate-400 mb-2">
                      Component Data Flow
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {blueprint.architecture.connections.map((conn, idx) => {
                        const fromNode = blueprint.architecture.nodes.find((n) => n.id === conn.from);
                        const toNode = blueprint.architecture.nodes.find((n) => n.id === conn.to);
                        return (
                          <div
                            key={`${conn.from}-${conn.to}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] text-[#071A33]"
                          >
                            <span className="font-semibold">{fromNode?.title || conn.from}</span>
                            <ArrowRight className="w-3 h-3 text-[#10B99A]" />
                            <span className="text-[#176DB2] font-semibold">{conn.label}</span>
                            <ArrowRight className="w-3 h-3 text-[#10B99A]" />
                            <span className="font-semibold">{toNode?.title || conn.to}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Architecture Node Inspector */}
                <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-[#F5F8FA] p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#176DB2]">
                    <Network className="w-4 h-4" />
                    Component Details
                  </div>
                  {(() => {
                    const node = selectedArchNode || blueprint.architecture.nodes[0];
                    if (!node) return null;
                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase text-slate-400">
                            Layer: {node.layer}
                          </span>
                          <SourceBadge source={node.source} />
                        </div>
                        <h3 className="text-base font-bold text-[#071A33]">{node.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{node.detail}</p>
                        {node.techStack && (
                          <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs">
                            <div className="text-[10px] font-bold uppercase text-slate-400">
                              Stack / Requirement Status
                            </div>
                            <div className="font-semibold text-[#071A33] mt-0.5">{node.techStack}</div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </section>
          )}

          {/* F. Feature Interaction Map */}
          {sectionVisible('features') && (
            <section className="s2s-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#176DB2] text-white text-xs font-extrabold flex items-center justify-center">
                    F
                  </span>
                  <h2 className="text-lg font-bold text-[#071A33]">Feature Interaction Map</h2>
                </div>
                <span className="text-xs text-slate-500">
                  How confirmed, accepted, and pending features connect
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {blueprint.featureMap.nodes.map((fNode) => (
                  <div
                    key={fNode.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      fNode.status === 'confirmed'
                        ? 'bg-[#E8F8F4]/50 border-[#10B99A]/35'
                        : fNode.status === 'recommended'
                        ? 'bg-[#EAF3FA]/60 border-[#176DB2]/35'
                        : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {fNode.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          fNode.status === 'confirmed'
                            ? 'bg-[#10B99A] text-white'
                            : fNode.status === 'recommended'
                            ? 'bg-[#176DB2] text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {fNode.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#071A33]">{fNode.title}</h3>
                    <p className="text-xs text-slate-600">{fNode.description}</p>
                  </div>
                ))}
              </div>

              {blueprint.featureMap.edges.length > 0 && (
                <div className="p-4 rounded-xl bg-[#F5F8FA] border border-slate-200">
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-2 flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-[#176DB2]" />
                    Feature Dependency & Interaction Links
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {blueprint.featureMap.edges.map((edge, idx) => {
                      const from = blueprint.featureMap.nodes.find((n) => n.id === edge.from);
                      const to = blueprint.featureMap.nodes.find((n) => n.id === edge.to);
                      return (
                        <span
                          key={`${edge.from}-${edge.to}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#071A33]"
                        >
                          <strong className="truncate max-w-[150px]">{from?.title || edge.from}</strong>
                          <span className="text-[10px] font-bold text-[#10B99A] uppercase">
                            — {edge.interaction} →
                          </span>
                          <strong className="truncate max-w-[150px]">{to?.title || edge.to}</strong>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* G. Final Expected Product */}
          {sectionVisible('outcome') && (
            <section className="rounded-2xl bg-gradient-to-br from-[#071A33] via-[#0b274b] to-[#176DB2] text-white p-6 sm:p-8 space-y-5 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#10B99A] text-[#071A33] text-xs font-extrabold flex items-center justify-center">
                    G
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Final Expected Product Outcome
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#10B99A] text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Client Alignment Summary
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-sm sm:text-base text-white font-semibold leading-relaxed">
                    {blueprint.finalProduct.summary}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {blueprint.finalProduct.endToEndOutcome}
                  </p>
                </div>

                <div className="lg:col-span-5 bg-white/10 rounded-xl p-4 border border-white/15 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#10B99A]">
                    Confirmed & Included Capabilities
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-100">
                    {blueprint.finalProduct.keyCapabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#10B99A] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {blueprint.finalProduct.assumptions.length > 0 && (
                <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-amber-300">
                    Open Assumptions & Next Actions
                  </div>
                  {blueprint.finalProduct.assumptions.map((a) => (
                    <div key={a} className="text-xs text-slate-200">
                      • {a}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setPage('brief')}
                  className="btn-teal px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2"
                >
                  Generate & Approve Project Brief
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
