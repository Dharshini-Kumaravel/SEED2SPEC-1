import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AppLanguage } from '../i18n/translations';
import {
  INITIAL_ACTIVITIES,
  INITIAL_DEMO_PROJECT,
  INITIAL_NOTIFICATIONS,
  buildLocalBlueprint,
} from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  ActivityItem,
  DeliverableFile,
  DeliverableReviewStatus,
  DeliverableSubmission,
  DevTask,
  MembershipRole,
  MilestoneItem,
  NotificationItem,
  PageId,
  Project,
  ProjectBriefData,
  RecommendationItem,
  RequirementStatus,
  UserRole,
  VisualBlueprint,
} from '../types';

const STORAGE_KEY = 'seed2spec_app_state_v1';
const LEGACY_STORAGE_KEY = 'briefready_app_state_v2';
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  preferredLanguage?: string;
}

interface StoredState {
  language: AppLanguage;
  user: AuthUser | null;
  role: UserRole;
  isAuthenticated: boolean;
  currentPage: PageId;
  pendingInviteToken: string | null;
  projects: Project[];
  activeProjectId: string | null;
  notifications: NotificationItem[];
  activities: ActivityItem[];
}

export interface DiscoveredIdea {
  title: string;
  tagline?: string;
  description: string;
  category?: string;
  features: string[];
  recommendedStack?: string;
}

interface AppContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  user: AuthUser | null;
  role: UserRole;
  isAuthenticated: boolean;
  currentPage: PageId;
  pendingInviteToken: string | null;
  clearPendingInviteToken: () => void;
  projects: Project[];
  activeProject: Project | null;
  notifications: NotificationItem[];
  activities: ActivityItem[];
  unreadCount: number;
  supabaseEnabled: boolean;
  setPage: (page: PageId) => void;
  loginUser: (user: AuthUser) => void;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  updateUserProfile: (updates: Partial<AuthUser>) => Promise<void>;
  setActiveProjectId: (id: string) => void;
  addProject: (project: Project) => void;
  createProjectViaApi: (input: {
    title: string;
    category: string;
    description: string;
    targetAudience: string;
    mainObjective: string;
    preferredLanguage: string;
    technicalPreferences?: string;
    deadline?: string;
    additionalNotes?: string;
  }) => Promise<Project>;
  discoverIdeasViaApi: (input: {
    goal: string;
    audience: string;
    problem: string;
    solutionType: string;
    features: string;
  }) => Promise<{ ideas: DiscoveredIdea[]; aiMode: string }>;
  generateProjectBlueprint: (projectId?: string) => Promise<VisualBlueprint | null>;
  loadDemoProject: () => void;
  updateRequirementStatus: (reqId: string, status: RequirementStatus) => void;
  editRequirement: (reqId: string, title: string, explanation: string) => void;
  addRequirementFromInput: (input: {
    text: string;
    preferredLanguage?: string;
    inputMethod?: 'text' | 'voice';
  }) => Promise<void>;
  resolveFlag: (flagId: string, note: string) => void;
  answerClarification: (
    clarId: string,
    answer: string,
    meta?: { inputMethod?: 'text' | 'voice'; originalInput?: string }
  ) => void;
  addClarificationQuestion: (input: {
    requirementId: string;
    question: string;
    options?: string[];
  }) => void;
  skipClarification: (clarId: string) => void;
  updateRecommendation: (
    recId: string,
    status: RecommendationItem['status'],
    modifiedNote?: string
  ) => void;
  resolveConflict: (conflictId: string, resolution: string) => void;
  addMilestone: (milestone: Omit<MilestoneItem, 'id'>) => void;
  updateMilestone: (milestoneId: string, updates: Partial<MilestoneItem>) => void;
  updateTask: (taskId: string, updates: Partial<DevTask>) => void;
  addTask: (task: Omit<DevTask, 'id'>) => void;
  submitDeliverable: (input: {
    projectId?: string;
    milestoneId?: string;
    milestoneName: string;
    submissionTitle: string;
    description: string;
    files: File[];
  }) => Promise<DeliverableSubmission | null>;
  reuseDesignViaApi: (input: {
    sourceProjectId: string;
    sourceSubmissionId: string;
    targetProjectId: string;
    attachedFiles: DeliverableFile[];
  }) => Promise<Project | null>;
  reviewDeliverable: (input: {
    submissionId: string;
    decision: Extract<DeliverableReviewStatus, 'Under Review' | 'Changes Requested' | 'Approved'>;
    feedbackText: string;
    inputMethod?: 'text' | 'voice';
    originalLanguage?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  addMessageReply: (
    threadId: string,
    text: string,
    meta?: {
      inputMethod?: 'text' | 'voice';
      originalText?: string;
      originalLanguage?: string;
      attachments?: DeliverableFile[];
    }
  ) => void;
  createMessageThread: (
    subject: string,
    requirementTitle: string,
    text: string,
    meta?: {
      inputMethod?: 'text' | 'voice';
      originalText?: string;
      originalLanguage?: string;
      attachments?: DeliverableFile[];
    }
  ) => void;
  confirmAnswerInBrief: (threadId: string) => void;
  updateBrief: (updates: Partial<ProjectBriefData>) => void;
  reviewProjectBrief: (input: {
    decision: 'Pending Client Approval' | 'Changes Requested' | 'Approved';
    note?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateMemberRole: (userId: string, newRole: 'Client' | 'Developer') => Promise<void>;
  removeProjectMember: (userId: string) => Promise<void>;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const getInitialInviteToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('invite');
};

const getDefaultState = (): StoredState => ({
  language: 'en',
  user: null,
  role: 'client',
  isAuthenticated: false,
  currentPage: getInitialInviteToken() ? 'auth' : 'landing',
  pendingInviteToken: getInitialInviteToken(),
  projects: [],
  activeProjectId: null,
  notifications: [],
  activities: [],
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredState>(() => {
    const inviteToken = getInitialInviteToken();
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoredState;
        return {
          ...parsed,
          pendingInviteToken: inviteToken || parsed.pendingInviteToken || null,
          currentPage: inviteToken
            ? parsed.isAuthenticated
              ? 'connections'
              : 'auth'
            : parsed.currentPage,
        };
      }
    } catch {
      // ignore storage errors
    }
    return getDefaultState();
  });

  const authHeaders = (userOverride?: AuthUser | null): Record<string, string> => {
    const u = userOverride || state.user;
    const token = localStorage.getItem('seed2spec_token');
    const clientSession = localStorage.getItem('seed2spec_client_session');
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (clientSession) headers['x-client-session'] = clientSession;
    if (u?.id) headers['x-user-id'] = u.id;
    if (u?.role) headers['x-user-role'] = u.role;
    return headers;
  };

  const refreshStateFromBackend = (u?: AuthUser | null) => {
    fetch(`${API_URL}/state`, { headers: authHeaders(u) })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.projects)) {
          setState((prev) => ({
            ...prev,
            projects: data.projects.length > 0 ? data.projects : prev.projects,
            activeProjectId: prev.activeProjectId || data.projects[0]?.id || null,
            notifications:
              data.notifications && data.notifications.length > 0
                ? data.notifications
                : prev.notifications,
            activities:
              data.activities && data.activities.length > 0
                ? data.activities
                : prev.activities,
          }));
        }
      })
      .catch(() => {
        // Backend offline; continue with local state
      });
  };

  // Sync from backend on mount
  useEffect(() => {
    refreshStateFromBackend();
  }, []);

  // Optional Supabase Auth & Realtime sync when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user;
      if (sessionUser) {
        const roleMeta = (sessionUser.user_metadata?.role === 'developer'
          ? 'developer'
          : 'client') as UserRole;
        const authUser: AuthUser = {
          id: sessionUser.id,
          name:
            (sessionUser.user_metadata?.full_name as string) ||
            sessionUser.email?.split('@')[0] ||
            'User',
          email: sessionUser.email || '',
          role: roleMeta,
          company: (sessionUser.user_metadata?.company as string) || '',
        };
        setState((prev) => ({
          ...prev,
          user: prev.user || authUser,
          role: prev.user?.role || authUser.role,
          isAuthenticated: true,
        }));
      }
    });

    const channel = supabase
      .channel('seed2spec-workspace-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        () => {
          refreshStateFromBackend();
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const activeProject =
    state.projects.find((p) => p.id === state.activeProjectId) || state.projects[0] || null;

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const syncProjectToBackend = (proj: Project) => {
    fetch(`${API_URL}/projects/${proj.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(proj),
    }).catch(() => {});
  };

  const pushActivity = (
    prev: StoredState,
    actor: string,
    role: UserRole | 'AI',
    action: string
  ): ActivityItem[] => [
    {
      id: `act-${Date.now()}`,
      actor,
      role,
      action,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    ...prev.activities,
  ];

  const pushNotification = (
    prev: StoredState,
    title: string,
    description: string,
    type: NotificationItem['type']
  ): NotificationItem[] => [
    {
      id: `notif-${Date.now()}`,
      title,
      description,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type,
    },
    ...prev.notifications,
  ];

  const updateActiveProject = (
    prev: StoredState,
    updater: (proj: Project) => Project
  ): Project[] => {
    const target =
      prev.projects.find((p) => p.id === prev.activeProjectId) || prev.projects[0] || null;
    if (!target) return prev.projects;
    return prev.projects.map((p) => {
      if (p.id === target.id) {
        const updated = updater(p);
        syncProjectToBackend(updated);
        return updated;
      }
      return p;
    });
  };

  const setPage = (page: PageId) => setState((prev) => ({ ...prev, currentPage: page }));
  const setLanguage = (language: AppLanguage) => setState((prev) => ({ ...prev, language }));

  const clearPendingInviteToken = () => {
    if (typeof window !== 'undefined' && window.location.search.includes('invite=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('invite');
      window.history.replaceState({}, '', url.pathname + url.search);
    }
    setState((prev) => ({ ...prev, pendingInviteToken: null }));
  };

  const loginUser = (user: AuthUser) => {
    refreshStateFromBackend(user);
    setState((prev) => ({
      ...prev,
      user,
      role: user.role,
      isAuthenticated: true,
      currentPage: prev.pendingInviteToken
        ? 'connections'
        : user.role === 'client'
        ? 'overview'
        : 'dev-overview',
    }));
  };

  const loginAs = (role: UserRole) =>
    setState((prev) => ({
      ...prev,
      role,
      isAuthenticated: true,
      currentPage: role === 'client' ? 'overview' : 'dev-overview',
    }));

  const logout = () => {
    localStorage.removeItem('seed2spec_token');
    localStorage.removeItem('seed2spec_client_session');
    localStorage.removeItem('briefready_token');
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setState((prev) => ({
      ...prev,
      user: null,
      isAuthenticated: false,
      currentPage: 'landing',
    }));
  };

  const switchRole = (role: UserRole) =>
    setState((prev) => {
      if (prev.user?.role === 'client' && localStorage.getItem('seed2spec_client_session')) {
        return { ...prev, role: 'client', currentPage: 'overview' };
      }
      return {
        ...prev,
        role,
        isAuthenticated: true,
        currentPage: role === 'client' ? 'overview' : 'dev-overview',
      };
    });

  const updateUserProfile = async (updates: Partial<AuthUser>) => {
    if (state.user) {
      try {
        await fetch(`${API_URL}/auth/profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify({ userId: state.user.id, ...updates }),
        });
      } catch {
        // continue with local update
      }
      if (supabase) {
        supabase.auth
          .updateUser({
            data: {
              full_name: updates.name,
              company: updates.company,
              preferred_language: updates.preferredLanguage,
            },
          })
          .catch(() => {});
      }
    }
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...updates } : prev.user,
    }));
  };

  const setActiveProjectId = (id: string) =>
    setState((prev) => ({ ...prev, activeProjectId: id }));

  const addProject = (project: Project) =>
    setState((prev) => ({
      ...prev,
      projects: [project, ...prev.projects.filter((p) => p.id !== project.id)],
      activeProjectId: project.id,
      currentPage: 'analysis',
      activities: pushActivity(
        prev,
        prev.user?.name || 'User',
        prev.role,
        `Added project "${project.title}"`
      ),
      notifications: pushNotification(
        prev,
        'Project Ready in Workspace',
        `SEED2SPEC loaded ${project.requirements.length} requirements for "${project.title}".`,
        'clarification'
      ),
    }));

  const createProjectViaApi = async (input: {
    title: string;
    category: string;
    description: string;
    targetAudience: string;
    mainObjective: string;
    preferredLanguage: string;
    technicalPreferences?: string;
    deadline?: string;
    additionalNotes?: string;
  }) => {
    const res = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({
        ...input,
        ownerId: state.user?.id,
        ownerName: state.user?.name,
        ownerEmail: state.user?.email,
      }),
    });
    if (!res.ok) throw new Error('Failed to create project');
    const data = await res.json();
    addProject(data.project);
    if (data.passcode) {
      window.prompt('Project passcode generated. Copy and share it with the Client:', data.passcode);
    }
    return data.project as Project;
  };

  const discoverIdeasViaApi = async (input: {
    goal: string;
    audience: string;
    problem: string;
    solutionType: string;
    features: string;
  }) => {
    try {
      const res = await fetch(`${API_URL}/ideas/discover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        return (await res.json()) as { ideas: DiscoveredIdea[]; aiMode: string };
      }
    } catch {
      // Fallback below
    }

    const userFeats = input.features
      .split(/,|\n/)
      .map((f) => f.trim())
      .filter(Boolean);
    const shortGoal = input.goal.trim() || 'streamline key workflows';
    return {
      aiMode: 'local-fallback',
      ideas: [
        {
          title: `${shortGoal.split(' ').slice(0, 3).join(' ')} Platform`,
          tagline: `Tailored for ${input.audience || 'your target users'}`,
          description: `A ${input.solutionType.toLowerCase()} helping ${input.audience || 'users'} solve "${input.problem || 'workflow friction'}" and ${shortGoal.toLowerCase()}.`,
          category: input.solutionType,
          features: [
            ...(userFeats.length ? userFeats.slice(0, 2) : ['Guided onboarding', 'Core action workspace']),
            'Real-time status tracking',
            'Automated notifications',
          ],
          recommendedStack:
            input.solutionType === 'Mobile Application'
              ? 'React Native + Node.js API'
              : 'React + TypeScript + REST API',
        },
        {
          title: `Smart ${shortGoal.split(' ').slice(0, 2).join(' ')} Portal`,
          tagline: 'AI-assisted operational hub',
          description: `Addresses "${input.problem || 'manual bottlenecks'}" with guided intake, smart recommendations, and a unified overview dashboard.`,
          category: input.solutionType,
          features: [
            'Role-based workspace dashboard',
            'Smart intake & filtering',
            ...(userFeats.length ? userFeats.slice(0, 1) : ['Analytics & reporting']),
            'Client-team collaboration',
          ],
          recommendedStack: 'React + Express + PostgreSQL',
        },
      ],
    };
  };

  const generateProjectBlueprint = async (projectId?: string): Promise<VisualBlueprint | null> => {
    const target =
      (projectId ? state.projects.find((p) => p.id === projectId) : activeProject) || null;
    if (!target) return null;

    let blueprint: VisualBlueprint;
    try {
      const res = await fetch(`${API_URL}/projects/${target.id}/blueprint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(target),
      });
      if (res.ok) {
        const data = await res.json();
        blueprint = data.blueprint as VisualBlueprint;
      } else {
        throw new Error('Blueprint endpoint unavailable');
      }
    } catch {
      blueprint = buildLocalBlueprint(target);
    }

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === target.id ? { ...p, blueprint } : p)),
      notifications: pushNotification(
        prev,
        'Visual Project Blueprint Ready',
        `Generated interactive architecture, user journey, and screen previews for "${target.title}".`,
        'brief'
      ),
      activities: pushActivity(
        prev,
        'SEED2SPEC AI',
        'AI',
        `Generated Visual Project Blueprint for "${target.title}"`
      ),
    }));

    return blueprint;
  };

  const loadDemoProject = () => {
    fetch(`${API_URL}/reset-demo`, { method: 'POST' }).catch(() => {});
    const demoWithBlueprint: Project = {
      ...INITIAL_DEMO_PROJECT,
      blueprint: buildLocalBlueprint(INITIAL_DEMO_PROJECT),
    };
    setState((prev) => ({
      ...prev,
      projects: [demoWithBlueprint],
      activeProjectId: demoWithBlueprint.id,
      notifications: INITIAL_NOTIFICATIONS,
      activities: INITIAL_ACTIVITIES,
      currentPage: prev.isAuthenticated
        ? prev.role === 'client'
          ? 'overview'
          : 'dev-overview'
        : 'landing',
    }));
  };

  const updateRequirementStatus = (reqId: string, status: RequirementStatus) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        requirements: proj.requirements.map((r) => (r.id === reqId ? { ...r, status } : r)),
      })),
      activities: pushActivity(
        prev,
        prev.user?.name || prev.role,
        prev.role,
        `Updated requirement status to ${status.toUpperCase()}`
      ),
    }));

  const editRequirement = (reqId: string, title: string, explanation: string) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        requirements: proj.requirements.map((r) =>
          r.id === reqId ? { ...r, title, explanation } : r
        ),
      })),
    }));

  const addRequirementFromInput = async ({
    text,
    preferredLanguage = 'English',
    inputMethod = 'text',
  }: {
    text: string;
    preferredLanguage?: string;
    inputMethod?: 'text' | 'voice';
  }) => {
    if (!activeProject || !text.trim()) return;
    let structured = text.trim();
    let detectedLanguage = preferredLanguage;

    try {
      const res = await fetch(`${API_URL}/ai/multilingual`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          preferredLanguage,
          context: activeProject.title,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        structured = data.englishStructured || text.trim();
        detectedLanguage = data.detectedLanguage || preferredLanguage;
      }
    } catch {
      // keep raw text when backend offline
    }

    const newReqId = `req-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        requirements: [
          ...proj.requirements,
          {
            id: newReqId,
            title: structured.length > 72 ? `${structured.slice(0, 69)}...` : structured,
            statement: structured,
            originalInput: text.trim(),
            originalLanguage: detectedLanguage,
            status: 'confirmed',
            explanation: `Submitted via ${inputMethod} (${detectedLanguage}). Original input preserved.`,
            category: 'Client Submission',
          },
        ],
      })),
      notifications: pushNotification(
        prev,
        'New Requirement Submitted',
        `${prev.user?.name || 'Client'} added a requirement via ${inputMethod} (${detectedLanguage}).`,
        'clarification'
      ),
      activities: pushActivity(
        prev,
        prev.user?.name || 'Client',
        prev.role,
        `Submitted requirement via ${inputMethod}: "${structured.slice(0, 50)}"`
      ),
    }));
  };

  const resolveFlag = (flagId: string, note: string) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        flags: proj.flags.map((f) =>
          f.id === flagId ? { ...f, resolved: true, resolutionNote: note } : f
        ),
      })),
      activities: pushActivity(prev, prev.user?.name || 'Client', 'client', 'Resolved flagged requirement'),
    }));

  const answerClarification = (
    clarId: string,
    answer: string,
    meta?: { inputMethod?: 'text' | 'voice'; originalInput?: string }
  ) =>
    setState((prev) => {
      if (!activeProject) return prev;
      const clar = activeProject.clarifications.find((c) => c.id === clarId);
      const reqId = clar?.requirementId;
      return {
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          clarifications: proj.clarifications.map((c) =>
            c.id === clarId
              ? {
                  ...c,
                  answered: true,
                  selectedAnswer: answer,
                  inputMethod: meta?.inputMethod || 'text',
                  originalInput: meta?.originalInput || answer,
                }
              : c
          ),
          requirements: proj.requirements.map((r) =>
            r.id === reqId
              ? {
                  ...r,
                  status: 'confirmed',
                  explanation: `Clarified by client (${meta?.inputMethod || 'text'}): ${answer}`,
                  statement: answer,
                  originalInput: meta?.originalInput || r.originalInput,
                }
              : r
          ),
        })),
        notifications: pushNotification(
          prev,
          'Client answered a clarification',
          `Clarification resolved: "${answer}"`,
          'clarification'
        ),
        activities: pushActivity(
          prev,
          prev.user?.name || 'Client',
          'client',
          `Answered clarification: "${answer}"`
        ),
      };
    });

  const addClarificationQuestion = ({
    requirementId,
    question,
    options = [],
  }: {
    requirementId: string;
    question: string;
    options?: string[];
  }) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        clarifications: [
          ...proj.clarifications,
          {
            id: `clar-${Date.now()}`,
            requirementId,
            question,
            options,
            createdByRole: prev.role,
            answered: false,
          },
        ],
      })),
      notifications: pushNotification(
        prev,
        'New Clarification Question',
        question,
        'clarification'
      ),
      activities: pushActivity(
        prev,
        prev.user?.name || prev.role,
        prev.role,
        `Created clarification question: "${question}"`
      ),
    }));

  const skipClarification = (clarId: string) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        clarifications: proj.clarifications.map((c) =>
          c.id === clarId ? { ...c, skipped: true } : c
        ),
      })),
    }));

  const updateRecommendation = (
    recId: string,
    status: RecommendationItem['status'],
    modifiedNote?: string
  ) =>
    setState((prev) => {
      if (!activeProject) return prev;
      const rec = activeProject.recommendations.find((r) => r.id === recId);
      return {
        ...prev,
        projects: updateActiveProject(prev, (proj) => {
          const updatedRecs = proj.recommendations.map((r) =>
            r.id === recId ? { ...r, status, modifiedNote } : r
          );
          let updatedReqs = proj.requirements;
          if ((status === 'accepted' || status === 'modified') && rec) {
            const exists = proj.requirements.some((r) => r.id === `rec-req-${rec.id}`);
            if (!exists) {
              updatedReqs = [
                ...proj.requirements,
                {
                  id: `rec-req-${rec.id}`,
                  title: modifiedNote ? `${rec.title} (${modifiedNote})` : rec.title,
                  statement: rec.description,
                  status: 'confirmed',
                  explanation: 'Accepted from AI Recommendation Assistant.',
                  category: 'Recommended',
                },
              ];
            }
          } else if (status === 'rejected' && rec) {
            updatedReqs = proj.requirements.filter((r) => r.id !== `rec-req-${rec.id}`);
          }
          return {
            ...proj,
            recommendations: updatedRecs,
            requirements: updatedReqs,
          };
        }),
        activities: pushActivity(
          prev,
          prev.user?.name || 'Client',
          'client',
          `${status.toUpperCase()} AI recommendation "${rec?.title ?? ''}"`
        ),
      };
    });

  const resolveConflict = (conflictId: string, resolution: string) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        conflicts: proj.conflicts.map((c) =>
          c.id === conflictId ? { ...c, resolved: true, resolution } : c
        ),
      })),
      activities: pushActivity(
        prev,
        prev.user?.name || 'Client',
        'client',
        `Resolved requirement conflict: ${resolution}`
      ),
    }));

  const addMilestone = (milestone: Omit<MilestoneItem, 'id'>) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        milestones: [...(proj.milestones || []), { ...milestone, id: `ms-${Date.now()}` }],
      })),
      activities: pushActivity(
        prev,
        prev.user?.name || 'Developer',
        'developer',
        `Created milestone "${milestone.name}"`
      ),
    }));

  const updateMilestone = (milestoneId: string, updates: Partial<MilestoneItem>) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        milestones: (proj.milestones || []).map((m) =>
          m.id === milestoneId ? { ...m, ...updates } : m
        ),
      })),
    }));

  const updateTask = (taskId: string, updates: Partial<DevTask>) =>
    setState((prev) => {
      if (!activeProject) return prev;
      const task = activeProject.tasks.find((t) => t.id === taskId);
      const statusChanged = updates.status && updates.status !== task?.status;
      return {
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          tasks: proj.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
        })),
        notifications: statusChanged
          ? pushNotification(
              prev,
              updates.status === 'Completed'
                ? 'Developer completed a task'
                : 'Task status updated',
              `"${task?.name}" is now ${updates.status}.`,
              'task'
            )
          : prev.notifications,
        activities: pushActivity(
          prev,
          prev.user?.name || 'Developer',
          'developer',
          `Updated task "${task?.name}"${updates.status ? ` to ${updates.status}` : ''}`
        ),
      };
    });

  const addTask = (task: Omit<DevTask, 'id'>) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        tasks: [...proj.tasks, { ...task, id: `task-${Date.now()}` }],
      })),
      activities: pushActivity(
        prev,
        prev.user?.name || 'Developer',
        'developer',
        `Added new development task "${task.name}"`
      ),
    }));

  const submitDeliverable = async ({
    projectId,
    milestoneId,
    milestoneName,
    submissionTitle,
    description,
    files,
  }: {
    projectId?: string;
    milestoneId?: string;
    milestoneName: string;
    submissionTitle: string;
    description: string;
    files: File[];
  }): Promise<DeliverableSubmission | null> => {
    const targetProject =
      state.projects.find((project) => project.id === projectId) || activeProject;
    if (!targetProject) return null;

    // Optional Supabase Storage upload when configured
    const supabaseUploadedFiles: DeliverableFile[] = [];
    if (supabase && files.length > 0) {
      for (const file of files) {
        const path = `${targetProject.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error } = await supabase.storage.from('project-deliverables').upload(path, file);
        if (!error) {
          const { data: signed } = await supabase.storage
            .from('project-deliverables')
            .createSignedUrl(path, 60 * 60 * 24 * 7);
          supabaseUploadedFiles.push({
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            fileName: file.name,
            fileType: file.type,
            fileCategory: file.type.startsWith('image/')
              ? 'image'
              : file.type.startsWith('video/')
              ? 'video'
              : file.type === 'application/pdf'
              ? 'pdf'
              : 'other',
            fileSize: file.size,
            storagePath: path,
            publicUrl: signed?.signedUrl || '',
          });
        }
      }
    }

    try {
      const formData = new FormData();
      formData.append(
        'payload',
        JSON.stringify({
          milestoneId: milestoneId || '',
          milestoneName,
          submissionTitle,
          description,
          submittedByName: state.user?.name || 'Developer',
          attachedFiles: supabaseUploadedFiles,
        })
      );
      if (supabaseUploadedFiles.length === 0) {
        files.forEach((f) => formData.append('files', f));
      }

      const res = await fetch(`${API_URL}/projects/${targetProject.id}/deliverables`, {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const updatedProj = data.project as Project;
        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === updatedProj.id ? updatedProj : p)),
          notifications: pushNotification(
            prev,
            data.submission.versionNumber > 1
              ? `Revision v${data.submission.versionNumber} Submitted`
              : 'New Visual Deliverable Submitted',
            `${data.submission.submittedByName} submitted "${submissionTitle}" for ${milestoneName}.`,
            'progress'
          ),
          activities: pushActivity(
            prev,
            data.submission.submittedByName,
            'developer',
            `Uploaded visual deliverable "${submissionTitle}" v${data.submission.versionNumber}`
          ),
        }));
        return data.submission as DeliverableSubmission;
      }
    } catch {
      // Offline local immutable fallback below (using data URLs for small images/files)
    }

    const readLocalFile = (f: File): Promise<DeliverableFile> =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve({
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            fileName: f.name,
            fileType: f.type,
            fileCategory: f.type.startsWith('image/')
              ? 'image'
              : f.type.startsWith('video/')
              ? 'video'
              : f.type === 'application/pdf'
              ? 'pdf'
              : 'other',
            fileSize: f.size,
            storagePath: f.name,
            publicUrl: typeof reader.result === 'string' ? reader.result : '',
          });
        reader.readAsDataURL(f);
      });

    const localFiles =
      supabaseUploadedFiles.length > 0
        ? supabaseUploadedFiles
        : await Promise.all(files.map(readLocalFile));

    const existing = targetProject.deliverables || [];
    const sameMilestone = existing.filter(
      (d) => d.milestoneName.toLowerCase() === milestoneName.trim().toLowerCase()
    );
    const nextVersion =
      sameMilestone.reduce((max, d) => Math.max(max, d.versionNumber || 1), 0) + 1;

    const submission: DeliverableSubmission = {
      id: `deliv-${Date.now()}`,
      projectId: targetProject.id,
      milestoneId,
      milestoneName: milestoneName.trim(),
      submissionTitle: submissionTitle.trim(),
      description: description.trim(),
      versionNumber: nextVersion,
      files: localFiles,
      submittedBy: state.user?.id || 'developer',
      submittedByName: state.user?.name || 'Developer',
      submittedAt: new Date().toISOString(),
      reviewStatus: nextVersion > 1 ? 'Revision Submitted' : 'Submitted for Review',
      feedback: [],
    };

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        project.id === targetProject.id
          ? { ...project, deliverables: [submission, ...(project.deliverables || [])] }
          : project
      ),
      notifications: pushNotification(
        prev,
        nextVersion > 1 ? `Revision v${nextVersion} Submitted` : 'New Visual Deliverable Submitted',
        `${submission.submittedByName} submitted "${submissionTitle}" (v${nextVersion}).`,
        'progress'
      ),
      activities: pushActivity(
        prev,
        submission.submittedByName,
        'developer',
        `Uploaded visual deliverable "${submissionTitle}" v${nextVersion}`
      ),
    }));

    return submission;
  };

  const reuseDesignViaApi = async ({
    sourceProjectId,
    sourceSubmissionId,
    targetProjectId,
    attachedFiles,
  }: {
    sourceProjectId: string;
    sourceSubmissionId: string;
    targetProjectId: string;
    attachedFiles: DeliverableFile[];
  }): Promise<Project | null> => {
    const sourceProject = state.projects.find((project) => project.id === sourceProjectId);
    const targetProject = state.projects.find((project) => project.id === targetProjectId);
    const sourceSubmission = sourceProject?.deliverables?.find(
      (submission) => submission.id === sourceSubmissionId
    );

    if (!sourceProject || !targetProject || !sourceSubmission || !state.user) {
      throw new Error('The source design or destination project is no longer available.');
    }

    const copiedFiles: DeliverableFile[] = [];
    try {
      for (const [index, file] of sourceSubmission.files.entries()) {
        const suppliedCopy = attachedFiles[index];
        if (supabase && file.storagePath.startsWith(`${sourceProjectId}/`)) {
          const copiedPath = suppliedCopy?.storagePath;
          if (!copiedPath || !copiedPath.startsWith(`${targetProjectId}/`)) {
            throw new Error(`A secure copy could not be prepared for "${file.fileName}".`);
          }
          const { data, error } = await supabase.storage
            .from('project-deliverables')
            .copy(file.storagePath, copiedPath);
          if (error) throw error;
          copiedFiles.push({
            ...file,
            storagePath: data.path,
            publicUrl: '',
          });
          const { data: signed, error: signedUrlError } = await supabase.storage
            .from('project-deliverables')
            .createSignedUrl(data.path, 60 * 60 * 24 * 7);
          if (signedUrlError) throw signedUrlError;
          copiedFiles[copiedFiles.length - 1].publicUrl = signed.signedUrl;
        } else {
          copiedFiles.push(suppliedCopy || file);
        }
      }

      const res = await fetch(`${API_URL}/projects/${targetProjectId}/reuse-design`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          sourceProjectId,
          sourceSubmissionId,
          copiedFiles,
        }),
      });
      const data = (await res.json()) as { project?: Project; error?: string };
      if (!res.ok || !data.project) {
        throw new Error(data.error || 'The design could not be reused.');
      }
      const updatedProject = data.project;

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((project) =>
          project.id === updatedProject.id ? updatedProject : project
        ),
        activities: pushActivity(
          prev,
          state.user?.name || 'Developer',
          'developer',
          `Reused "${sourceSubmission.submissionTitle}" in ${targetProject.title}`
        ),
      }));
      return data.project;
    } catch (error) {
      if (supabase) {
        const copiedPaths = copiedFiles
          .filter((file) => file.storagePath.startsWith(`${targetProjectId}/`))
          .map((file) => file.storagePath);
        if (copiedPaths.length > 0) {
          const { error: cleanupError } = await supabase.storage
            .from('project-deliverables')
            .remove(copiedPaths);
          if (cleanupError) {
            console.error('Unable to clean up incomplete reused design copies.', cleanupError);
          }
        }
      }
      throw error;
    }
  };

  const reviewDeliverable = async ({
    submissionId,
    decision,
    feedbackText,
    inputMethod = 'text',
    originalLanguage = 'English',
  }: {
    submissionId: string;
    decision: Extract<DeliverableReviewStatus, 'Under Review' | 'Changes Requested' | 'Approved'>;
    feedbackText: string;
    inputMethod?: 'text' | 'voice';
    originalLanguage?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!activeProject) return { ok: false, error: 'No active project.' };
    if (state.role === 'developer' && decision !== 'Under Review') {
      return { ok: false, error: 'Developers cannot approve or request changes on their own deliverables.' };
    }

    try {
      const res = await fetch(
        `${API_URL}/projects/${activeProject.id}/deliverables/${submissionId}/review`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify({
            decision,
            feedbackText,
            inputMethod,
            originalLanguage,
            reviewerName: state.user?.name || 'Client',
            reviewerRole: state.role,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Review action rejected.' };
      }
      const updatedProj = data.project as Project;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === updatedProj.id ? updatedProj : p)),
        notifications: pushNotification(
          prev,
          `Deliverable ${decision}`,
          feedbackText || `Submission marked as ${decision}.`,
          decision === 'Approved' ? 'approval' : 'progress'
        ),
        activities: pushActivity(
          prev,
          state.user?.name || 'Client',
          'client',
          `${decision} visual deliverable v${data.submission.versionNumber}`
        ),
      }));
      return { ok: true };
    } catch {
      // Offline fallback
      const nowIso = new Date().toISOString();
      const author = state.user?.name || 'Client';
      setState((prev) => ({
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          deliverables: (proj.deliverables || []).map((d) =>
            d.id === submissionId
              ? {
                  ...d,
                  reviewStatus: decision,
                  reviewedByName: author,
                  reviewedAt: nowIso,
                  feedback: feedbackText.trim()
                    ? [
                        ...(d.feedback || []),
                        {
                          id: `fb-${Date.now()}`,
                          authorId: state.user?.id || 'client',
                          authorName: author,
                          authorRole: 'Client',
                          decision,
                          text: feedbackText.trim(),
                          inputMethod,
                          originalLanguage,
                          createdAt: nowIso,
                        },
                      ]
                    : d.feedback || [],
                }
              : d
          ),
        })),
        notifications: pushNotification(
          prev,
          `Deliverable ${decision}`,
          feedbackText || `Deliverable marked as ${decision}.`,
          decision === 'Approved' ? 'approval' : 'progress'
        ),
      }));
      return { ok: true };
    }
  };

  const addMessageReply = (
    threadId: string,
    text: string,
    meta?: {
      inputMethod?: 'text' | 'voice';
      originalText?: string;
      originalLanguage?: string;
      attachments?: DeliverableFile[];
    }
  ) =>
    setState((prev) => {
      const sender = prev.role;
      const senderName = prev.user?.name || (sender === 'client' ? 'Client' : 'Developer');
      return {
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          messages: proj.messages.map((m) =>
            m.id === threadId
              ? {
                  ...m,
                  status: sender === 'client' ? 'answered' : m.status,
                  messages: [
                    ...m.messages,
                    {
                      id: `m-${Date.now()}`,
                      sender,
                      senderName,
                      text,
                      originalText: meta?.originalText || text,
                      originalLanguage: meta?.originalLanguage || 'English',
                      inputMethod: meta?.inputMethod || 'text',
                      attachments: meta?.attachments || [],
                      timestamp: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                    },
                  ],
                }
              : m
          ),
        })),
        notifications: pushNotification(
          prev,
          sender === 'developer' ? 'Developer raised a new question' : 'Client replied to a question',
          `${senderName}: "${text}"`,
          'question'
        ),
        activities: pushActivity(prev, senderName, sender, `Replied: "${text}"`),
      };
    });

  const createMessageThread = (
    subject: string,
    requirementTitle: string,
    text: string,
    meta?: {
      inputMethod?: 'text' | 'voice';
      originalText?: string;
      originalLanguage?: string;
      attachments?: DeliverableFile[];
    }
  ) =>
    setState((prev) => {
      const senderName = prev.user?.name || (prev.role === 'client' ? 'Client' : 'Developer');
      return {
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          messages: [
            {
              id: `msg-${Date.now()}`,
              subject,
              requirementTitle,
              status: 'pending',
              messages: [
                {
                  id: `m-${Date.now()}`,
                  sender: prev.role,
                  senderName,
                  text,
                  originalText: meta?.originalText || text,
                  originalLanguage: meta?.originalLanguage || 'English',
                  inputMethod: meta?.inputMethod || 'text',
                  attachments: meta?.attachments || [],
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            },
            ...proj.messages,
          ],
        })),
        notifications: pushNotification(
          prev,
          'New requirement message',
          `${senderName}: "${text}"`,
          'question'
        ),
        activities: pushActivity(prev, senderName, prev.role, `Sent message: "${subject}"`),
      };
    });

  const confirmAnswerInBrief = (threadId: string) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        messages: proj.messages.map((m) =>
          m.id === threadId ? { ...m, status: 'confirmed_in_brief' } : m
        ),
      })),
      notifications: pushNotification(
        prev,
        'Project brief updated',
        'Client confirmed requirement answer and updated the official Project Brief.',
        'brief'
      ),
      activities: pushActivity(
        prev,
        prev.user?.name || 'Client',
        'client',
        'Confirmed Q&A into official Project Brief'
      ),
    }));

  const updateBrief = (updates: Partial<ProjectBriefData>) =>
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => {
        const nextVer = (proj.brief.versionNumber || 1) + 1;
        return {
          ...proj,
          brief: {
            ...proj.brief,
            ...updates,
            versionNumber: nextVer,
            versionHistory: [
              {
                version: nextVer,
                updatedAt: new Date().toISOString(),
                updatedBy: prev.user?.name || prev.role,
                status: updates.approvalStatus || proj.brief.approvalStatus,
                note: 'Project Brief edited',
              },
              ...(proj.brief.versionHistory || []),
            ],
          },
        };
      }),
      notifications: updates.sharedWithDeveloper
        ? pushNotification(
            prev,
            'Project brief shared',
            'Project Brief has been shared with the developer.',
            'brief'
          )
        : prev.notifications,
      activities: pushActivity(prev, prev.user?.name || prev.role, prev.role, 'Updated Project Brief'),
    }));

  const reviewProjectBrief = async ({
    decision,
    note = '',
  }: {
    decision: 'Pending Client Approval' | 'Changes Requested' | 'Approved';
    note?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!activeProject) return { ok: false, error: 'No active project.' };
    if (
      state.role === 'developer' &&
      (decision === 'Approved' || decision === 'Changes Requested')
    ) {
      return {
        ok: false,
        error: 'Developers cannot approve or request changes on behalf of a Client.',
      };
    }

    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/brief/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          decision,
          note,
          reviewerName: state.user?.name || 'Client',
          reviewerRole: state.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Could not update brief status.' };
      const updatedProj = data.project as Project;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === updatedProj.id ? updatedProj : p)),
        notifications: pushNotification(
          prev,
          `Project Brief: ${decision}`,
          note || `Brief status updated to ${decision}.`,
          decision === 'Approved' ? 'approval' : 'brief'
        ),
        activities: pushActivity(
          prev,
          state.user?.name || 'Client',
          state.role,
          `${decision} Project Brief`
        ),
      }));
      return { ok: true };
    } catch {
      const nowIso = new Date().toISOString();
      const currentVer = activeProject.brief.versionNumber || 1;
      const nextVer = decision === 'Changes Requested' ? currentVer + 1 : currentVer;
      setState((prev) => ({
        ...prev,
        projects: updateActiveProject(prev, (proj) => ({
          ...proj,
          brief: {
            ...proj.brief,
            approvalStatus: decision,
            changeRequestNote:
              decision === 'Changes Requested' ? note : proj.brief.changeRequestNote,
            sharedWithDeveloper:
              decision === 'Approved' ? true : proj.brief.sharedWithDeveloper,
            versionNumber: nextVer,
            versionHistory: [
              {
                version: nextVer,
                updatedAt: nowIso,
                updatedBy: state.user?.name || 'Client',
                status: decision,
                note: note || `Marked as ${decision}`,
              },
              ...(proj.brief.versionHistory || []),
            ],
          },
          approvals: [
            {
              id: `app-${Date.now()}`,
              targetType: 'brief',
              versionNumber: nextVer,
              status: decision,
              approvedBy: state.user?.name || 'Client',
              notes: note,
              createdAt: nowIso,
            },
            ...(proj.approvals || []),
          ],
        })),
      }));
      return { ok: true };
    }
  };

  const updateMemberRole = async (userId: string, newRole: 'Client' | 'Developer') => {
    if (!activeProject) return;
    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/members/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === data.project.id ? data.project : p)),
        }));
        return;
      }
    } catch {
      // fallback below
    }
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        members: (proj.members || []).map((m) =>
          m.userId === userId && m.role !== 'Project Owner'
            ? { ...m, role: newRole as MembershipRole }
            : m
        ),
      })),
    }));
  };

  const removeProjectMember = async (userId: string) => {
    if (!activeProject) return;
    try {
      const res = await fetch(`${API_URL}/projects/${activeProject.id}/members/${userId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          projects: prev.projects.map((p) => (p.id === data.project.id ? data.project : p)),
        }));
        return;
      }
    } catch {
      // fallback below
    }
    setState((prev) => ({
      ...prev,
      projects: updateActiveProject(prev, (proj) => ({
        ...proj,
        members: (proj.members || []).filter(
          (m) => m.userId !== userId || m.role === 'Project Owner'
        ),
      })),
    }));
  };

  const markAllNotificationsRead = () =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));

  return (
    <AppContext.Provider
      value={{
        language: state.language || 'en',
        setLanguage,
        user: state.user,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
        currentPage: state.currentPage,
        pendingInviteToken: state.pendingInviteToken,
        clearPendingInviteToken,
        projects: state.projects,
        activeProject,
        notifications: state.notifications,
        activities: state.activities,
        unreadCount,
        supabaseEnabled: isSupabaseConfigured,
        setPage,
        loginUser,
        loginAs,
        logout,
        switchRole,
        updateUserProfile,
        setActiveProjectId,
        addProject,
        createProjectViaApi,
        discoverIdeasViaApi,
        generateProjectBlueprint,
        loadDemoProject,
        updateRequirementStatus,
        editRequirement,
        addRequirementFromInput,
        resolveFlag,
        answerClarification,
        addClarificationQuestion,
        skipClarification,
        updateRecommendation,
        resolveConflict,
        addMilestone,
        updateMilestone,
        updateTask,
        addTask,
        submitDeliverable,
        reuseDesignViaApi,
        reviewDeliverable,
        addMessageReply,
        createMessageThread,
        confirmAnswerInBrief,
        updateBrief,
        reviewProjectBrief,
        updateMemberRole,
        removeProjectMember,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
