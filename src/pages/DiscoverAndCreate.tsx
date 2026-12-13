import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  Compass,
  FilePlus2,
  Layers,
  Loader2,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useApp, type DiscoveredIdea } from '../context/AppContext';
import { createProjectFromRequest } from '../data/mockData';

const CATEGORIES = [
  'Web Application',
  'Mobile Application',
  'SaaS Platform',
  'Software Development',
  'AI / ML Product',
  'UI/UX Prototype',
  'General Project',
];

const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Telugu', 'Malayalam'];
const API_URL = 'http://localhost:4000/api';

const SUGGESTED_FEATURES: Record<string, string[]> = {
  'Mobile Application': ['User sign-in & profile', 'Personalized home feed', 'Push notifications', 'Admin dashboard'],
  'Web Application': ['Responsive portal', 'Search & filtering', 'Role-based access', 'Analytics dashboard'],
  'SaaS Platform': ['Multi-tenant workspaces', 'Subscription billing', 'Team invitations', 'Audit & analytics'],
  'Software Development': ['Role-based access', 'Centralized dashboard', 'Activity history', 'Admin controls'],
  'UI/UX Prototype': ['User journey mapping', 'Interactive prototype', 'Accessible design system', 'Responsive layouts'],
  'AI / ML Product': ['AI-powered recommendations', 'Feedback correction loop', 'Insights dashboard', 'Model controls'],
  'General Project': ['User onboarding', 'Centralized dashboard', 'Notifications', 'Admin controls'],
};

export const DiscoverAndCreate: React.FC = () => {
  const { addProject, createProjectViaApi, discoverIdeasViaApi } = useApp();
  const [mode, setMode] = useState<'discovery' | 'request'>('request');
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Option A: Guided Idea Discovery
  const [goal, setGoal] = useState('');
  const [audience, setAudience] = useState('');
  const [problem, setProblem] = useState('');
  const [solutionType, setSolutionType] = useState('Web Application');
  const [discoveryFeatures, setDiscoveryFeatures] = useState('');
  const [discoveredIdeas, setDiscoveredIdeas] = useState<DiscoveredIdea[]>([]);
  const [discovering, setDiscovering] = useState(false);
  const [discoverySource, setDiscoverySource] = useState('');

  // Option B: Multi-step Project Idea Submission
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Web Application');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [mainObjective, setMainObjective] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [techPrefs, setTechPrefs] = useState('');
  const [additionalFeatures, setAdditionalFeatures] = useState('');

  // Step 3: Solution Preview before Creating
  const [reviewFeatures, setReviewFeatures] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [previewSource, setPreviewSource] = useState('');
  const [newFeature, setNewFeature] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [analyzingPreview, setAnalyzingPreview] = useState(false);
  const [error, setError] = useState('');

  const handleDiscoverIdeas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim() || !audience.trim() || !problem.trim()) {
      setError('Please answer the goal, target user, and problem questions so AI can tailor concepts.');
      return;
    }
    setError('');
    setDiscovering(true);
    try {
      const result = await discoverIdeasViaApi({
        goal,
        audience,
        problem,
        solutionType,
        features: discoveryFeatures,
      });
      setDiscoveredIdeas(result.ideas);
      setDiscoverySource(
        result.aiMode === 'gemini-live' ? 'Gemini AI Discovery' : 'SEED2SPEC Smart Discovery'
      );
    } finally {
      setDiscovering(false);
    }
  };

  const selectIdea = (idea: DiscoveredIdea) => {
    setTitle(idea.title);
    setCategory(idea.category || solutionType);
    setDescription(idea.description);
    setTargetAudience(audience);
    setMainObjective(goal);
    setAdditionalFeatures(idea.features.join(', '));
    setTechPrefs(idea.recommendedStack || '');
    setMode('request');
    setStep(1);
    setError('');
  };

  const handleNextStep = () => {
    if (!title.trim() || !description.trim()) {
      setError('Please enter a Project Title and describe your idea.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleRequestPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetAudience.trim() || !mainObjective.trim()) {
      setError('Please specify Target Audience and Main Objective before running AI analysis.');
      return;
    }
    setError('');
    setAnalyzingPreview(true);

    const clientFeatures = additionalFeatures
      .split(/,|\n/)
      .map((f) => f.trim())
      .filter(Boolean);

    let suggestedFeatures: string[] = [];
    try {
      const response = await fetch(`${API_URL}/solution-preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          description: clientFeatures.length
            ? `${description.trim()} Requested features: ${clientFeatures.join(', ')}.`
            : description,
          targetAudience,
          mainObjective,
        }),
      });
      if (!response.ok) throw new Error('AI preview unavailable');
      const result = (await response.json()) as {
        recommendations?: { title: string }[];
        aiMode?: string;
      };
      suggestedFeatures =
        result.recommendations?.map((r) => r.title).filter(Boolean) || [];
      setPreviewSource(
        result.aiMode === 'gemini-live'
          ? 'Analyzed live with Gemini AI'
          : 'Analyzed with SEED2SPEC Specification Engine'
      );
    } catch {
      suggestedFeatures = SUGGESTED_FEATURES[category] || SUGGESTED_FEATURES['General Project'];
      setPreviewSource('Offline Specification Suggestions');
    } finally {
      setAnalyzingPreview(false);
    }

    const combined = [...new Set([...clientFeatures, ...suggestedFeatures])];
    setReviewFeatures(combined);
    setSelectedFeatures(combined);
    setStep(3);
  };

  const handleFinalizeProject = async () => {
    if (!selectedFeatures.length) {
      setError('Keep at least one capability before creating the project.');
      return;
    }
    setSubmitting(true);
    setError('');
    const payload = {
      title: title.trim(),
      category,
      description: `${description.trim()}${
        selectedFeatures.length
          ? ` Key capabilities: ${selectedFeatures.join(', ')}.`
          : ''
      }`,
      targetAudience: targetAudience.trim(),
      mainObjective: mainObjective.trim(),
      preferredLanguage,
      technicalPreferences: techPrefs.trim(),
    };
    try {
      await createProjectViaApi(payload);
    } catch {
      addProject(createProjectFromRequest(payload));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((curr) =>
      curr.includes(feature) ? curr.filter((f) => f !== feature) : [...curr, feature]
    );
  };

  const addCustomFeature = () => {
    const feat = newFeature.trim();
    if (!feat || reviewFeatures.includes(feat)) return;
    setReviewFeatures((curr) => [...curr, feat]);
    setSelectedFeatures((curr) => [...curr, feat]);
    setNewFeature('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#071A33]">Discover & Create Project</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Explore product concepts with AI or submit your own idea for requirement extraction and visual blueprint modeling.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-xs self-start">
          <button
            type="button"
            onClick={() => {
              setMode('discovery');
              setError('');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'discovery'
                ? 'bg-[#071A33] text-white'
                : 'text-slate-600 hover:bg-[#F5F8FA]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#10B99A]" />
            Guided Idea Discovery
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('request');
              setError('');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'request'
                ? 'bg-[#071A33] text-white'
                : 'text-slate-600 hover:bg-[#F5F8FA]'
            }`}
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#10B99A]" />
            Submit My Project Idea
          </button>
        </div>
      </div>

      {mode === 'discovery' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleDiscoverIdeas} className="lg:col-span-5 s2s-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#E8F8F4] text-[#10B99A] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-base text-[#071A33]">Guided Idea Discovery</h2>
                <p className="text-xs text-slate-500">Answer 5 prompts to shape concrete product concepts.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                1. What outcome do you want to achieve? *
              </label>
              <input
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g., Help clinics reduce patient no-shows and streamline bookings"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                2. Who will use your product? *
              </label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., Patients, doctors, and clinic front-desk staff"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                3. What problem are they facing today? *
              </label>
              <input
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="e.g., Manual phone bookings cause double-bookings and missed visits"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                4. Preferred Product Format
              </label>
              <select
                value={solutionType}
                onChange={(e) => setSolutionType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#071A33] mb-1">
                5. Any features you already imagine? (Optional)
              </label>
              <input
                value={discoveryFeatures}
                onChange={(e) => setDiscoveryFeatures(e.target.value)}
                placeholder="e.g., SMS reminders, online payments, doctor calendar"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
              />
            </div>

            {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={discovering}
              className="btn-primary w-full py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {discovering ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Concepts...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Tailored Project Ideas
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {discoveredIdeas.length === 0 ? (
              <div className="s2s-card rounded-2xl p-10 text-center space-y-3 bg-blueprint-grid">
                <BrainCircuit className="w-10 h-10 text-[#176DB2] mx-auto" />
                <h3 className="text-base font-bold text-[#071A33]">AI Concept Workspace</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Fill out the discovery prompts on the left. SEED2SPEC will synthesize tailored project concepts with suggested features and architecture direction.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#176DB2]">
                    {discoverySource}
                  </span>
                  <span className="text-xs text-slate-500">
                    {discoveredIdeas.length} concepts generated
                  </span>
                </div>
                {discoveredIdeas.map((idea) => (
                  <div key={idea.title} className="s2s-card s2s-card-hover rounded-2xl p-6 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base text-[#071A33]">{idea.title}</h3>
                        {idea.tagline && (
                          <p className="text-xs font-semibold text-[#10B99A]">{idea.tagline}</p>
                        )}
                      </div>
                      {idea.category && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#EAF3FA] text-[#176DB2] font-bold">
                          {idea.category}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{idea.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {idea.features.map((f) => (
                        <span
                          key={f}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-[#F5F8FA] border border-slate-200 text-[#071A33]"
                        >
                          <Check className="w-3 h-3 text-[#10B99A]" />
                          {f}
                        </span>
                      ))}
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100">
                      {idea.recommendedStack && (
                        <span className="text-[11px] font-mono text-slate-500">
                          Suggested stack: {idea.recommendedStack}
                        </span>
                      )}
                      <button
                        onClick={() => selectIdea(idea)}
                        className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        Use This Concept & Refine
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Multi-Step Progress Indicator */}
          <div className="s2s-card rounded-2xl p-4">
            <div className="grid grid-cols-3 gap-3">
              {[
                { num: 1, label: 'Step 1: Core Idea & Vision' },
                { num: 2, label: 'Step 2: Audience, Goals & Tech' },
                { num: 3, label: 'Step 3: AI Scope Preview & Launch' },
              ].map((s) => {
                const active = step === s.num;
                const done = step > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => {
                      if (s.num < step) setStep(s.num as 1 | 2 | 3);
                    }}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                      active
                        ? 'border-[#176DB2] bg-[#EAF3FA]/70'
                        : done
                        ? 'border-[#10B99A]/40 bg-[#E8F8F4]/60 cursor-pointer'
                        : 'border-slate-200 bg-[#F5F8FA] opacity-70 cursor-default'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#176DB2] text-white'
                          : done
                          ? 'bg-[#10B99A] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </span>
                    <span className="text-xs font-bold text-[#071A33] truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {step === 1 && (
            <div className="s2s-card rounded-2xl p-6 sm:p-8 max-w-3xl space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#071A33]">Describe Your Project Idea</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Write naturally as if explaining your idea to a product architect.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Project Title *
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., CareSync Clinic Booking Portal"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Project Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#071A33] mb-1">
                  Project Description *
                </label>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what users should be able to do, key workflows, and any important expectations..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                />
              </div>

              {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Continue to Audience & Goals
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleRequestPreview} className="s2s-card rounded-2xl p-6 sm:p-8 max-w-3xl space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#071A33]">Target Users, Objectives & Preferences</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  These inputs help SEED2SPEC identify user roles, missing workflows, and architecture assumptions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Target Audience *
                  </label>
                  <input
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., Outpatients, clinic doctors, receptionists"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Main Objective *
                  </label>
                  <input
                    value={mainObjective}
                    onChange={(e) => setMainObjective(e.target.value)}
                    placeholder="e.g., Enable instant appointment booking with reminders"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Preferred Language
                  </label>
                  <select
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071A33] mb-1">
                    Technical Preferences (Optional)
                  </label>
                  <input
                    value={techPrefs}
                    onChange={(e) => setTechPrefs(e.target.value)}
                    placeholder="e.g., React, PostgreSQL, Razorpay (leave blank if unsure)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#071A33] mb-1">
                  Additional Features (Optional, comma-separated)
                </label>
                <input
                  value={additionalFeatures}
                  onChange={(e) => setAdditionalFeatures(e.target.value)}
                  placeholder="e.g., Patient history, WhatsApp reminders, Invoice PDF"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                />
              </div>

              {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#071A33] hover:bg-slate-50"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={analyzingPreview}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
                >
                  {analyzingPreview ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Running AI Analysis...
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="w-4 h-4" />
                      Analyze Idea & Preview Scope
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="s2s-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#10B99A]">
                      {previewSource}
                    </span>
                    <h2 className="text-xl font-extrabold text-[#071A33] mt-0.5">{title}</h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Confirm the initial capabilities you want SEED2SPEC to include before running full Requirement Intelligence.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#071A33] hover:bg-slate-50"
                  >
                    Edit Inputs
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {reviewFeatures.map((feature) => {
                    const selected = selectedFeatures.includes(feature);
                    return (
                      <button
                        key={feature}
                        type="button"
                        onClick={() => toggleFeature(feature)}
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition ${
                          selected
                            ? 'border-[#10B99A] bg-[#E8F8F4] text-[#071A33]'
                            : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        {selected ? (
                          <CheckCircle2 className="w-4 h-4 text-[#10B99A] shrink-0" />
                        ) : (
                          <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className="flex-1">{feature}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2 pt-2">
                  <input
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomFeature();
                      }
                    }}
                    placeholder="Add another capability..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#176DB2]"
                  />
                  <button
                    type="button"
                    onClick={addCustomFeature}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#071A33] hover:bg-[#F5F8FA]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#EAF3FA]/60 border border-[#176DB2]/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-[#071A33]">
                    <Layers className="w-4 h-4 text-[#176DB2] shrink-0" />
                    <span>
                      <strong>{selectedFeatures.length} capabilities</strong> selected. Next, SEED2SPEC will extract requirements, detect flags & conflicts, and unlock your Visual Blueprint.
                    </span>
                  </div>
                </div>

                {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#071A33]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalizeProject}
                    disabled={submitting}
                    className="btn-teal inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing & Creating Project...
                      </>
                    ) : (
                      <>
                        Create Project & View Requirement Analysis
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
