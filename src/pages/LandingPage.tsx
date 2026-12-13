import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  FileText,
  Flag,
  GitBranch,
  Globe,
  HelpCircle,
  Layers,
  LayoutTemplate,
  Lightbulb,
  Menu,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { LANGUAGE_LABELS, TRANSLATIONS, type AppLanguage } from '../i18n/translations';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI-Powered Idea Analysis',
    desc: 'Transform plain-language descriptions into structured product foundations in seconds.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: Layers,
    title: 'Requirement Extraction',
    desc: 'Automatically separates functional, non-functional, user, and missing requirements.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: Flag,
    title: 'Green and Red Flag Detection',
    desc: 'Spot crystal-clear specifications versus vague assumptions before engineering begins.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: HelpCircle,
    title: 'AI Clarification Assistant',
    desc: 'Guided, focused questions resolve ambiguities and convert gaps into confirmed scope.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: GitBranch,
    title: 'Conflict and Dependency Detection',
    desc: 'Catch contradictory rules and downstream scope impacts before writing a single line of code.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: Lightbulb,
    title: 'Smart Feature Recommendations',
    desc: 'Review AI-suggested capabilities and accept, modify, or reject them into your scope.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: ShieldCheck,
    title: 'Project Readiness Score',
    desc: 'Live clarity and completeness metrics computed directly from confirmed requirements.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: LayoutTemplate,
    title: 'Visual Project Blueprint',
    desc: 'See user roles, journey flowcharts, screen wireframes, and system architecture dynamically.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: FileText,
    title: 'Project Brief Generation',
    desc: 'Export an editable 12-section specification ready for review, PDF print, and sign-off.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: Users,
    title: 'Client-Developer Collaboration',
    desc: 'Invite teammates via secure links, codes, or email and link Q&A directly to requirements.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: TrendingUp,
    title: 'Task and Progress Tracking',
    desc: 'Monitor real developer execution separately from AI specification readiness.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
  {
    icon: Globe,
    title: 'Multilingual Voice & Text Input',
    desc: 'Speak or type in English, Tamil, Hindi, Telugu, Malayalam, or Kannada with technical terms preserved.',
    accent: 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25',
  },
  {
    icon: ClipboardCheck,
    title: 'Visual Deliverables & Reviews',
    desc: 'Developers upload versioned milestone screenshots and demos; clients review, give voice feedback, and approve.',
    accent: 'bg-[#E8F8F4] text-[#10B99A] border-[#10B99A]/25',
  },
];

const WORKFLOW_STEPS = [
  { num: '01', title: 'Idea Submission', detail: 'Describe your product naturally or use guided discovery.', icon: Sparkles },
  { num: '02', title: 'AI Analysis', detail: 'Extract functional, non-functional & missing items.', icon: BrainCircuit },
  { num: '03', title: 'Requirement Validation', detail: 'Detect red flags, conflicts & dependencies.', icon: ShieldCheck },
  { num: '04', title: 'Clarification', detail: 'Answer targeted AI questions to close gaps.', icon: HelpCircle },
  { num: '05', title: 'Feature Recommendations', detail: 'Accept, modify, or reject proposed scope.', icon: Lightbulb },
  { num: '06', title: 'Visual Blueprint', detail: 'Inspect roles, flows, wireframes & architecture.', icon: LayoutTemplate },
  { num: '07', title: 'Final Project Specification', detail: 'Approve & export a 12-section Project Brief.', icon: ClipboardCheck },
  { num: '08', title: 'Developer Handoff', detail: 'Collaborate on Q&A and track build tasks live.', icon: Code2 },
];

const PREVIEW_STAGES = [
  {
    id: 'idea',
    label: '1. Idea Input',
    badge: 'Client Prompt',
    title: 'Natural Language Product Idea',
  },
  {
    id: 'analyze',
    label: '2. AI Analysis',
    badge: 'Requirement Intelligence',
    title: 'Structured Extraction & Gap Detection',
  },
  {
    id: 'blueprint',
    label: '3. Visual Blueprint',
    badge: 'Interactive Preview',
    title: 'Dynamic Flows, Screens & Architecture',
  },
] as const;

export const LandingPage: React.FC = () => {
  const { setPage, language, setLanguage } = useApp();
  const t = TRANSLATIONS[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewStage, setPreviewStage] = useState<(typeof PREVIEW_STAGES)[number]['id']>('blueprint');

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="home" className="min-h-screen bg-[#F5F8FA] text-[#071A33] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <button
            onClick={() => scrollToSection('home')}
            className="flex items-center focus:outline-none shrink-0"
            aria-label="SEED2SPEC Home"
          >
            <BrandLogo size="md" />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#071A33]/80">
            <button onClick={() => scrollToSection('home')} className="hover:text-[#176DB2] transition">
              Home
            </button>
            <button onClick={() => scrollToSection('features')} className="hover:text-[#176DB2] transition">
              Features
            </button>
            <button onClick={() => scrollToSection('how-it-works')} className="hover:text-[#176DB2] transition">
              How It Works
            </button>
            <button onClick={() => scrollToSection('about')} className="hover:text-[#176DB2] transition">
              About
            </button>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F5F8FA] border border-slate-200">
              <Globe className="w-3.5 h-3.5 text-[#176DB2]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-semibold text-[#071A33] focus:outline-none cursor-pointer"
              >
                {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((lang) => (
                  <option key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setPage('auth')}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#071A33] hover:bg-[#EAF3FA] hover:text-[#176DB2] transition"
            >
              {t.signIn}
            </button>
            <button
              onClick={() => setPage('auth')}
              className="btn-teal px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs inline-flex items-center gap-1.5"
            >
              {t.getStarted}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#071A33] hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-semibold text-[#071A33]">
              <button onClick={() => scrollToSection('home')} className="text-left py-2 px-2 rounded-lg hover:bg-[#F5F8FA]">
                Home
              </button>
              <button onClick={() => scrollToSection('features')} className="text-left py-2 px-2 rounded-lg hover:bg-[#F5F8FA]">
                Features
              </button>
              <button onClick={() => scrollToSection('how-it-works')} className="text-left py-2 px-2 rounded-lg hover:bg-[#F5F8FA]">
                How It Works
              </button>
              <button onClick={() => scrollToSection('about')} className="text-left py-2 px-2 rounded-lg hover:bg-[#F5F8FA]">
                About
              </button>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F5F8FA] border border-slate-200">
                <Globe className="w-3.5 h-3.5 text-[#176DB2]" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                  className="bg-transparent text-xs font-semibold text-[#071A33] focus:outline-none"
                >
                  {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage('auth')}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-[#071A33]"
                >
                  {t.signIn}
                </button>
                <button
                  onClick={() => setPage('auth')}
                  className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  {t.getStarted}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-blueprint-grid border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F8F4] border border-[#10B99A]/30 text-[#071A33] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#10B99A]" />
                SEED2SPEC • {t.tagline}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#071A33] leading-[1.15]">
                Turn Your Ideas Into Build-Ready{' '}
                <span className="bg-gradient-to-r from-[#176DB2] to-[#10B99A] bg-clip-text text-transparent">
                  Project Specifications.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Describe your project in your own language. Let AI understand your vision, identify missing requirements, and transform your ideas into clear specifications, visual blueprints, and developer-ready project plans.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  onClick={() => setPage('auth')}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm shadow-sm"
                >
                  {t.getStarted}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#071A33] font-semibold text-sm border border-slate-200 hover:border-[#176DB2] hover:bg-[#EAF3FA]/60 transition"
                >
                  <Compass className="w-4 h-4 text-[#176DB2]" />
                  {t.exploreHow}
                </button>
              </div>

              {/* Trust Strip */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-200/80 max-w-lg">
                <div>
                  <div className="text-lg font-extrabold text-[#071A33]">12-Point</div>
                  <div className="text-xs text-slate-500">Structured Spec Briefs</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-[#10B99A]">Visual</div>
                  <div className="text-xs text-slate-500">Dynamic Product Blueprints</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-[#176DB2]">6 Languages</div>
                  <div className="text-xs text-slate-500">Voice & Text Collaboration</div>
                </div>
              </div>
            </div>

            {/* Right Interactive Product Preview */}
            <div className="lg:col-span-6">
              <div className="s2s-card rounded-2xl overflow-hidden border border-slate-200/90">
                {/* Preview Window Header */}
                <div className="bg-[#071A33] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B99A]" />
                    <span className="text-xs font-semibold text-white">
                      SEED2SPEC Specification Engine
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
                    {PREVIEW_STAGES.map((stage) => (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setPreviewStage(stage.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                          previewStage === stage.id
                            ? 'bg-[#10B99A] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {stage.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Connected Pipeline Preview */}
                <div className="p-5 sm:p-6 bg-white space-y-4">
                  {/* Step 1: Idea Input Card */}
                  <div
                    onClick={() => setPreviewStage('idea')}
                    className={`rounded-xl border p-4 cursor-pointer transition ${
                      previewStage === 'idea'
                        ? 'border-[#176DB2] bg-[#EAF3FA]/60'
                        : 'border-slate-200 bg-[#F5F8FA]/60 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#176DB2]">
                        <Sparkles className="w-3.5 h-3.5" />
                        Client Idea Input
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-[#071A33]">
                        Plain Language
                      </span>
                    </div>
                    <p className="text-xs text-[#071A33] font-medium leading-relaxed">
                      "Build a clinic appointment portal where patients book doctors online, receive reminders, and pay consultation fees."
                    </p>
                  </div>

                  {/* Step 2: AI Analysis & Missing Requirements */}
                  <div
                    onClick={() => setPreviewStage('analyze')}
                    className={`rounded-xl border p-4 cursor-pointer transition ${
                      previewStage === 'analyze'
                        ? 'border-[#10B99A] bg-[#E8F8F4]/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#071A33]">
                        <BrainCircuit className="w-3.5 h-3.5 text-[#10B99A]" />
                        AI Requirement Analysis & Gap Detection
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8F4] text-[#10B99A]">
                        Readiness: 78%
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-lg bg-[#E8F8F4] border border-[#10B99A]/25">
                        <div className="font-bold text-[#071A33] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#10B99A]" />
                          Confirmed
                        </div>
                        <p className="text-slate-600 mt-0.5">Online slot booking & fee payment</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                        <div className="font-bold text-amber-900 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Clarifying
                        </div>
                        <p className="text-amber-800 mt-0.5">Cancellation & refund window?</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                        <div className="font-bold text-rose-900 flex items-center gap-1">
                          <Flag className="w-3.5 h-3.5 text-rose-600" />
                          Missing Detected
                        </div>
                        <p className="text-rose-800 mt-0.5">Doctor schedule & auth method</p>
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Visual Project Blueprint Preview */}
                  <div
                    onClick={() => setPreviewStage('blueprint')}
                    className={`rounded-xl border p-4 cursor-pointer transition ${
                      previewStage === 'blueprint'
                        ? 'border-[#176DB2] bg-[#EAF3FA]/65'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#176DB2]">
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        Visual Project Blueprint Generated
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        Roles • Journey • Screens • Architecture
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Mini User Journey */}
                      <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          User Journey Flow
                        </div>
                        <div className="space-y-1.5 text-[11px] font-medium text-[#071A33]">
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-[#071A33] text-white text-[9px] flex items-center justify-center font-bold">
                              1
                            </span>
                            Patient Signs In & Picks Specialty
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-[#176DB2] text-white text-[9px] flex items-center justify-center font-bold">
                              2
                            </span>
                            Selects Slot & Pays Fee
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-[#10B99A] text-white text-[9px] flex items-center justify-center font-bold">
                              3
                            </span>
                            Doctor Confirms & Reminder Sent
                          </div>
                        </div>
                      </div>

                      {/* Mini Screen & Arch Wireframe */}
                      <div className="rounded-lg bg-[#071A33] text-white p-3 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-[#10B99A] font-bold uppercase">
                          <span>Screen + Architecture</span>
                          <span>Synced</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          <div className="rounded bg-white/10 p-2 border border-white/10">
                            <div className="font-semibold">Patient Portal</div>
                            <div className="text-slate-300 text-[9px]">Booking UI</div>
                          </div>
                          <div className="rounded bg-white/10 p-2 border border-white/10">
                            <div className="font-semibold">API + Auth</div>
                            <div className="text-slate-300 text-[9px]">Role Guards</div>
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-300 flex items-center justify-between pt-0.5">
                          <span>Developer Handoff Ready</span>
                          <span className="text-[#10B99A] font-semibold">12-Sec Brief ✓</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 lg:py-22 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EAF3FA] text-[#176DB2] mb-3">
              Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#071A33]">
              Everything Needed to Turn Raw Ideas Into Build-Ready Specifications
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              SEED2SPEC combines AI requirement analysis, visual product modeling, and structured client-developer collaboration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="s2s-card s2s-card-hover rounded-2xl p-6 flex flex-col">
                  <div className={`w-11 h-11 rounded-xl border ${feat.accent} flex items-center justify-center mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#071A33]">{feat.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 lg:py-22 bg-[#F5F8FA] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#E8F8F4] text-[#10B99A] mb-3">
              End-to-End Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#071A33]">
              How SEED2SPEC Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Eight structured stages guide founders from a rough paragraph to a visual blueprint and verified developer handoff.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isHighlight = step.num === '06' || step.num === '07';
              return (
                <div key={step.num} className="relative">
                  <div
                    className={`s2s-card rounded-2xl p-5 h-full flex flex-col justify-between ${
                      isHighlight ? 'ring-2 ring-[#10B99A]/40 bg-[#E8F8F4]/30' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#071A33] text-white">
                          STEP {step.num}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-[#EAF3FA] text-[#176DB2] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>
                      <h3 className="text-base font-bold text-[#071A33]">{step.title}</h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-[#176DB2]">
                        <span>Next Stage</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About & CTA Section */}
      <section id="about" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#071A33] via-[#0c2b52] to-[#176DB2] text-white p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#10B99A] text-xs font-semibold">
                <Rocket className="w-3.5 h-3.5" />
                Built for Founders, Product Teams & Engineers
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                Eliminate Ambiguity Before Development Starts
              </h2>
              <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                Most software delays happen because clients imagine one product while developers read another. SEED2SPEC bridges that gap with verified requirements, visual product blueprints, and live developer collaboration.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <button
                onClick={() => setPage('auth')}
                className="btn-teal px-6 py-3.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto lg:w-full"
              >
                Start Your Specification
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage('auth')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 inline-flex items-center justify-center gap-2 w-full sm:w-auto lg:w-full transition"
              >
                <MessageSquare className="w-4 h-4" />
                Sign In to Workspace
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#071A33] text-slate-300 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo size="sm" framed />
            <p className="text-sm font-semibold text-white">From Ideas to Specifications.</p>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              AI-powered requirement analysis, visual project blueprints, and seamless client-developer handoff in one unified platform.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Product</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => scrollToSection('home')} className="hover:text-[#10B99A] transition">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('how-it-works')} className="hover:text-[#10B99A] transition">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('about')} className="hover:text-[#10B99A] transition">
                  About SEED2SPEC
                </button>
              </li>
              <li>
                <button onClick={() => setPage('auth')} className="hover:text-[#10B99A] transition">
                  Sign In / Get Started
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Features</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => scrollToSection('features')} className="hover:text-[#10B99A] transition">
                  AI Requirement Analysis
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('features')} className="hover:text-[#10B99A] transition">
                  Visual Project Blueprint
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('features')} className="hover:text-[#10B99A] transition">
                  Project Brief Generator
                </button>
              </li>
              <li>
                <button onClick={() => scrollToSection('features')} className="hover:text-[#10B99A] transition">
                  Client-Developer Sync
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© 2026 SEED2SPEC. All rights reserved.</span>
          <span>SEED2SPEC • From Ideas to Specifications.</span>
        </div>
      </footer>
    </div>
  );
};
