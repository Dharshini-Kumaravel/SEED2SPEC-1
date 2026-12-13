export type UserRole = 'client' | 'developer';

export type PageId =
  | 'landing'
  | 'auth'
  | 'overview'
  | 'projects'
  | 'discover'
  | 'analysis'
  | 'clarifications'
  | 'recommendations'
  | 'blueprint'
  | 'brief'
  | 'deliverables'
  | 'progress'
  | 'messages'
  | 'notifications'
  | 'settings'
  | 'dev-overview'
  | 'dev-projects'
  | 'dev-requirements'
  | 'dev-tasks'
  | 'dev-ask'
  | 'previous-designs'
  | 'connections';

export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';

export interface RequirementItem {
  id: string;
  title: string;
  statement?: string;
  originalInput?: string;
  originalLanguage?: string;
  isAiProposed?: boolean;
  status: RequirementStatus;
  explanation: string;
  category?: string;
}

export interface FlagItem {
  id: string;
  type: 'green' | 'red' | 'missing';
  label: string;
  sentence: string;
  reason: string;
  question: string;
  resolved: boolean;
  resolutionNote?: string;
}

export interface ClarificationQuestion {
  id: string;
  requirementId: string;
  question: string;
  options: string[];
  selectedAnswer?: string;
  customAnswer?: string;
  originalInput?: string;
  inputMethod?: 'text' | 'voice';
  createdByRole?: UserRole | 'AI';
  answered: boolean;
  skipped?: boolean;
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  whyUseful: string;
  priority: 'Essential' | 'Optional';
  status: 'pending' | 'accepted' | 'rejected' | 'modified';
  modifiedNote?: string;
}

export interface ConflictItem {
  id: string;
  reqAId: string;
  reqAText: string;
  reqBId: string;
  reqBText: string;
  explanation: string;
  aiQuestion: string;
  resolved: boolean;
  resolution?: string;
}

export interface DependencyItem {
  id: string;
  title: string;
  dependsOn: string[];
  description: string;
  scopeImpact: string;
}

export type TaskStatus = 'To Do' | 'Not Started' | 'In Progress' | 'Under Review' | 'Completed';

export interface MilestoneItem {
  id: string;
  name: string;
  description: string;
  targetDate: string;
  status: 'Planned' | 'In Progress' | 'Submitted for Review' | 'Completed';
}

export interface DevTask {
  id: string;
  milestoneId?: string;
  name: string;
  description: string;
  assignedMember?: string;
  status: TaskStatus;
  priority: 'High' | 'Medium' | 'Low';
  startDate?: string;
  dueDate: string;
  progressNote: string;
}

export type DeliverableReviewStatus =
  | 'Draft'
  | 'Submitted for Review'
  | 'Under Review'
  | 'Changes Requested'
  | 'Revision Submitted'
  | 'Approved';

export interface DeliverableFile {
  id: string;
  fileName: string;
  fileType: string;
  fileCategory: 'image' | 'video' | 'pdf' | 'diagram' | 'other';
  fileSize: number;
  storagePath: string;
  publicUrl: string;
}

export interface ReviewFeedbackItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: MembershipRole | string;
  decision: 'Comment' | 'Under Review' | 'Changes Requested' | 'Approved';
  text: string;
  inputMethod: 'text' | 'voice';
  originalLanguage?: string;
  createdAt: string;
}

export interface DeliverableSubmission {
  id: string;
  projectId: string;
  milestoneId?: string;
  milestoneName: string;
  submissionTitle: string;
  description: string;
  versionNumber: number;
  files: DeliverableFile[];
  submittedBy: string;
  submittedByName: string;
  submittedAt: string;
  reviewStatus: DeliverableReviewStatus;
  reviewedBy?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  feedback: ReviewFeedbackItem[];
}

export interface ApprovalHistoryItem {
  id: string;
  targetType: 'brief' | 'deliverable' | 'milestone';
  targetId?: string;
  versionNumber?: number;
  status: string;
  approvedBy: string;
  notes: string;
  createdAt: string;
}

export interface MessageReply {
  id: string;
  sender: UserRole;
  senderName: string;
  text: string;
  originalText?: string;
  originalLanguage?: string;
  inputMethod?: 'text' | 'voice';
  attachments?: DeliverableFile[];
  timestamp: string;
}

export interface MessageThread {
  id: string;
  requirementId?: string;
  requirementTitle?: string;
  subject: string;
  status: 'pending' | 'answered' | 'confirmed_in_brief';
  messages: MessageReply[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  type: 'question' | 'clarification' | 'approval' | 'brief' | 'task' | 'progress';
}

export interface ActivityItem {
  id: string;
  actor: string;
  role: UserRole | 'AI';
  action: string;
  timestamp: string;
}

export interface BriefVersionEntry {
  version: number;
  updatedAt: string;
  updatedBy: string;
  status: string;
  note: string;
}

export interface ProjectBriefData {
  overview: string;
  objectives: string;
  targetAudience: string;
  scope: string;
  nonFunctional: string;
  deliverables: string;
  acceptanceCriteria: string;
  assumptions: string;
  technicalRecommendations?: string;
  changeRequestNote?: string;
  versionNumber?: number;
  versionHistory?: BriefVersionEntry[];
  approvalStatus: 'Draft' | 'Pending Client Approval' | 'Changes Requested' | 'Approved';
  sharedWithDeveloper: boolean;
}

export type BlueprintSource = 'confirmed' | 'ai-proposed';

export interface BlueprintRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  source: BlueprintSource;
}

export interface BlueprintJourneyStep {
  id: string;
  stepNumber: number;
  actor: string;
  title: string;
  description: string;
  screenId?: string;
  conditionLabel?: string;
  source: BlueprintSource;
}

export type BlueprintScreenLayout =
  | 'auth'
  | 'feed'
  | 'dashboard'
  | 'detail'
  | 'checkout'
  | 'workflow'
  | 'admin'
  | 'profile';

export interface BlueprintScreen {
  id: string;
  name: string;
  role: string;
  purpose: string;
  layoutType: BlueprintScreenLayout;
  keyElements: string[];
  actions: string[];
  linkedRequirements: string[];
  source: BlueprintSource;
}

export interface BlueprintArchNode {
  id: string;
  layer: 'client' | 'auth' | 'api' | 'data' | 'integrations' | 'ai';
  title: string;
  subtitle: string;
  detail: string;
  techStack?: string;
  source: BlueprintSource;
}

export interface BlueprintArchConnection {
  from: string;
  to: string;
  label: string;
}

export interface BlueprintFeatureNode {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'confirmed' | 'recommended' | 'pending';
}

export interface BlueprintFeatureEdge {
  from: string;
  to: string;
  interaction: string;
}

export interface VisualBlueprint {
  generatedAt: string;
  aiMode: 'gemini-live' | 'heuristic-nlp';
  scopeSnapshotCount: number;
  overview: {
    projectName: string;
    objective: string;
    targetAudience: string;
    mainPurpose: string;
    scopeSummary: string;
  };
  userRoles: BlueprintRole[];
  userJourney: BlueprintJourneyStep[];
  screens: BlueprintScreen[];
  architecture: {
    nodes: BlueprintArchNode[];
    connections: BlueprintArchConnection[];
    techAssumptionsNote: string;
  };
  featureMap: {
    nodes: BlueprintFeatureNode[];
    edges: BlueprintFeatureEdge[];
  };
  finalProduct: {
    summary: string;
    endToEndOutcome: string;
    keyCapabilities: string[];
    assumptions: string[];
  };
}

export type MembershipRole = 'Project Owner' | 'Developer' | 'Client';

export interface ProjectMember {
  userId: string;
  name: string;
  email: string;
  role: MembershipRole;
  joinedAt: string;
}

export interface ProjectInvitation {
  id: string;
  projectId: string;
  projectTitle: string;
  invitedBy: string;
  invitedByName: string;
  invitedEmail?: string;
  intendedRole: 'Developer' | 'Client';
  method: 'link' | 'code' | 'email';
  token: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  expiresAt: string;
  createdAt: string;
}

export interface Project {
  id: string;
  ownerId?: string;
  projectCode?: string;
  deadline?: string;
  additionalNotes?: string;
  members?: ProjectMember[];
  title: string;
  category: string;
  rawRequest: string;
  originalLanguage?: string;
  targetAudience: string;
  mainObjective: string;
  preferredLanguage: string;
  technicalPreferences?: string;
  createdAt: string;
  requirements: RequirementItem[];
  flags: FlagItem[];
  clarifications: ClarificationQuestion[];
  recommendations: RecommendationItem[];
  conflicts: ConflictItem[];
  dependencies: DependencyItem[];
  milestones?: MilestoneItem[];
  tasks: DevTask[];
  deliverables?: DeliverableSubmission[];
  approvals?: ApprovalHistoryItem[];
  messages: MessageThread[];
  brief: ProjectBriefData;
  blueprint?: VisualBlueprint;
}
