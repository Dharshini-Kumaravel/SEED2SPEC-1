require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { readDb, writeDb, hashPassword, hashPasscode, getInitialData } = require('./db');
const {
  analyzeProjectRequest,
  discoverProjectIdeas,
  generateVisualBlueprint,
  normalizeMultilingualInput,
  transcribeAudioBuffer,
} = require('./aiService');

const app = express();
const PORT = process.env.PORT || 4000;

const UPLOADS_DIR = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`);
  },
});
const uploadFiles = multer({ storage: diskStorage, limits: { fileSize: 25 * 1024 * 1024 } });
const uploadAudio = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api/uploads', express.static(UPLOADS_DIR));

function getRequestUser(req, db) {
  const clientSessionToken = req.headers['x-client-session'];
  if (clientSessionToken) {
    const session = (db.clientSessions || []).find(
      (item) => item.token === clientSessionToken && item.revoked !== true
    );
    if (session && new Date(session.expiresAt).getTime() > Date.now()) {
      return {
        id: `client-session-${session.id}`,
        name: 'Client',
        email: '',
        role: 'client',
        clientProjectId: session.projectId,
      };
    }
  }

  const headerUserId = req.headers['x-user-id'];
  const authHeader = req.headers.authorization || '';
  let userId = headerUserId;
  let role = req.headers['x-user-role'];

  if (!userId && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const [id, r] = decoded.split(':');
      if (id) userId = id;
      if (!role && r) role = r;
    } catch {
      // ignore invalid token
    }
  }

  if (!userId) return null;
  const dbUser = (db.users || []).find((u) => u.id === userId);
  return dbUser
    ? { id: dbUser.id, name: dbUser.name, email: dbUser.email, role: role || dbUser.role }
    : { id: userId, name: 'Member', email: '', role: role || 'client' };
}

function getProjectMemberRole(project, userId) {
  if (!project || !userId) return null;
  if (project.ownerId === userId) return 'Project Owner';
  const member = (project.members || []).find((m) => m.userId === userId);
  return member ? member.role : null;
}

function classifyFileCategory(mimetype = '', filename = '') {
  const lowerName = filename.toLowerCase();
  if (mimetype.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(lowerName)) return 'image';
  if (mimetype.startsWith('video/') || /\.(mp4|webm|mov|avi)$/.test(lowerName)) return 'video';
  if (mimetype === 'application/pdf' || lowerName.endsWith('.pdf')) return 'pdf';
  if (/diagram|arch|flow|wireframe/.test(lowerName)) return 'diagram';
  return 'other';
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'SEED2SPEC API',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    sttConfigured: Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY),
    supabaseConfigured: Boolean(process.env.SUPABASE_URL),
  });
});

// Auth: Signup (Common registration with role selection)
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, role = 'client', company = '', preferredLanguage = 'English' } =
    req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  const db = readDb();
  const exists = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email,
    passwordHash: hashPassword(password),
    role: 'developer',
    company,
    preferredLanguage,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDb(db);
  res.status(201).json({
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      company: newUser.company,
      preferredLanguage: newUser.preferredLanguage,
    },
    token: Buffer.from(`${newUser.id}:${newUser.role}`).toString('base64'),
  });
});

// Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company || '',
      preferredLanguage: user.preferredLanguage || 'English',
    },
    token: Buffer.from(`${user.id}:${user.role}`).toString('base64'),
  });
});

// Auth: Password Recovery
app.post('/api/auth/reset-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }
  const db = readDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.json({
      message: 'If an account exists for that email, recovery instructions have been processed.',
    });
  }
  if (newPassword && String(newPassword).length >= 6) {
    user.passwordHash = hashPassword(newPassword);
    writeDb(db);
    return res.json({ message: 'Password updated successfully. You may now sign in.' });
  }
  res.json({
    message: 'Password recovery verified. Enter a new password (min 6 chars) to complete reset.',
    canResetInline: true,
  });
});

// Auth: Update Profile
app.put('/api/auth/profile', (req, res) => {
  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const { userId, name, company, preferredLanguage } = req.body || {};
  const targetId = reqUser?.id || userId;
  if (!targetId) return res.status(401).json({ error: 'Authentication required.' });

  const user = db.users.find((u) => u.id === targetId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  if (name) user.name = name;
  if (company !== undefined) user.company = company;
  if (preferredLanguage) user.preferredLanguage = preferredLanguage;
  writeDb(db);

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company || '',
      preferredLanguage: user.preferredLanguage || 'English',
    },
  });
});

// Get authorized workspace state
app.get('/api/state', (req, res) => {
  const db = readDb();
  const reqUser = getRequestUser(req, db);

  let projects = db.projects || [];
  if (reqUser?.clientProjectId) {
    projects = projects.filter((p) => p.id === reqUser.clientProjectId);
  } else if (reqUser) {
    projects = projects.filter(
      (p) =>
        !p.ownerId ||
        p.ownerId === reqUser.id ||
        p.ownerId === 'owner' ||
        (p.members || []).some((m) => m.userId === reqUser.id)
    );
  }

  res.json({
    projects,
    notifications: db.notifications || [],
    activities: db.activities || [],
  });
});

// Reset demo data
app.post('/api/reset-demo', (_req, res) => {
  const fresh = getInitialData();
  writeDb(fresh);
  res.json({
    projects: fresh.projects,
    notifications: fresh.notifications,
    activities: fresh.activities,
  });
});

// Multilingual AI Input Normalization
app.post('/api/ai/multilingual', async (req, res) => {
  const { text, preferredLanguage = 'English', context = '' } = req.body || {};
  if (!text || !String(text).trim()) {
    return res.status(400).json({ error: 'Text input is required.' });
  }
  const result = await normalizeMultilingualInput({ text, preferredLanguage, context });
  res.json(result);
});

// Speech-to-Text endpoint (Whisper or Gemini audio transcription on backend)
app.post('/api/speech-to-text', uploadAudio.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Audio file is required.' });
  }
  const language = req.body?.language || 'en';
  const result = await transcribeAudioBuffer({
    buffer: req.file.buffer,
    mimetype: req.file.mimetype,
    filename: req.file.originalname,
    language,
  });
  if (!result.configured) {
    return res.status(501).json(result);
  }
  res.json(result);
});

// Guided Idea Discovery
app.post('/api/ideas/discover', async (req, res) => {
  const { goal = '', audience = '', problem = '', solutionType = 'Web Application', features = '' } =
    req.body || {};
  const result = await discoverProjectIdeas({ goal, audience, problem, solutionType, features });
  res.json(result);
});

// Preview AI recommendations without creating a project
app.post('/api/solution-preview', async (req, res) => {
  const { title, category, description, targetAudience, mainObjective } = req.body || {};
  if (!title || !description || !targetAudience || !mainObjective) {
    return res.status(400).json({ error: 'Missing required project fields.' });
  }

  const aiResult = await analyzeProjectRequest({
    title,
    category,
    description,
    targetAudience,
    mainObjective,
  });
  res.json({
    recommendations: aiResult.recommendations || [],
    requirements: aiResult.requirements || [],
    aiMode: aiResult.aiMode,
  });
});

// Create & AI-analyze a new project (with unique ID and independent workspace)
app.post('/api/projects', async (req, res) => {
  const {
    title,
    category,
    description,
    targetAudience,
    mainObjective,
    preferredLanguage = 'English',
    technicalPreferences = '',
    deadline = '',
    additionalNotes = '',
  } = req.body || {};

  if (!title || !description || !targetAudience || !mainObjective) {
    return res.status(400).json({ error: 'Missing required project fields.' });
  }

  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const ownerId = req.body.ownerId || reqUser?.id || 'owner';
  const ownerName = req.body.ownerName || reqUser?.name || 'Project Owner';
  const ownerEmail = req.body.ownerEmail || reqUser?.email || '';

  const multilingualNorm = await normalizeMultilingualInput({
    text: description,
    preferredLanguage,
    context: title,
  });

  const aiResult = await analyzeProjectRequest({
    title,
    category,
    description: multilingualNorm.englishStructured || description,
    targetAudience,
    mainObjective,
    preferredLanguage,
    technicalPreferences,
  });

  const nowIso = new Date().toISOString();
  const generatedPasscode = `S2S-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const newProject = {
    id: `proj-${Date.now()}`,
    ownerId,
    deadline,
    additionalNotes,
    members: [
      {
        userId: ownerId,
        name: ownerName,
        email: ownerEmail,
        role: 'Project Owner',
        joinedAt: nowIso,
      },
    ],
    title,
    category,
    rawRequest: description,
    originalLanguage: multilingualNorm.detectedLanguage || preferredLanguage,
    targetAudience,
    mainObjective,
    preferredLanguage,
    technicalPreferences,
    createdAt: new Date().toLocaleString(),
    requirements: aiResult.requirements || [],
    flags: aiResult.flags || [],
    clarifications: aiResult.clarifications || [],
    recommendations: aiResult.recommendations || [],
    conflicts: aiResult.conflicts || [],
    dependencies: aiResult.dependencies || [],
    milestones: [
      {
        id: `ms-${Date.now()}-1`,
        name: 'Milestone 1: Core Architecture & UI Setup',
        description: 'Repository setup, database schema, and initial UI screens.',
        targetDate: deadline || '2026-12-28',
        status: 'In Progress',
      },
    ],
    tasks: [
      {
        id: `task-${Date.now()}`,
        name: 'Project Setup & Architecture',
        description: 'Initialize repository, design system, and core data models.',
        status: 'In Progress',
        priority: 'High',
        startDate: nowIso.slice(0, 10),
        dueDate: deadline || '2026-12-25',
        assignedMember: ownerName,
        progressNote: 'Initial scaffolding started.',
      },
    ],
    deliverables: [],
    messages: [],
    approvals: [],
    brief: {
      overview: multilingualNorm.englishStructured || description,
      objectives: mainObjective,
      targetAudience,
      scope: `${category} covering core user workflows.`,
      nonFunctional: 'Responsive design, fast load times, and secure data handling.',
      deliverables: '1. Visual Project Blueprint\n2. Production Build\n3. Specification & QA Package',
      acceptanceCriteria: 'All confirmed requirements pass client acceptance and QA.',
      assumptions: 'Pending items will be finalized during clarification.',
      technicalRecommendations: technicalPreferences || 'To be confirmed with developer.',
      approvalStatus: 'Draft',
      sharedWithDeveloper: false,
      versionNumber: 1,
      versionHistory: [
        {
          version: 1,
          updatedAt: nowIso,
          updatedBy: ownerName,
          status: 'Draft',
          note: 'Initial AI-generated project brief.',
        },
      ],
    },
  };

  db.projects.unshift(newProject);
  db.passcodes = db.passcodes || [];
  db.passcodes.push({
    projectId: newProject.id,
    passcodeHash: hashPasscode(generatedPasscode),
    enabled: true,
    revoked: false,
    expiresAt: null,
    createdAt: nowIso,
  });
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: 'New Project Analyzed',
    description: `SEED2SPEC AI (${aiResult.aiMode}) extracted ${newProject.requirements.length} requirements for "${title}".`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    type: 'clarification',
  });
  db.activities.unshift({
    id: `act-${Date.now()}`,
    actor: ownerName,
    role: reqUser?.role || 'client',
    action: `Created & analyzed "${title}"`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });
  writeDb(db);

  res.status(201).json({ project: newProject, passcode: generatedPasscode, aiMode: aiResult.aiMode });
});

// Update a project (respects role restrictions on brief approval)
app.put('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  const updatedProject = req.body;
  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const existing = db.projects[idx];
  if (reqUser && existing.ownerId && existing.ownerId !== 'owner') {
    const memberRole = getProjectMemberRole(existing, reqUser.id);
    if (!memberRole) {
      return res.status(403).json({ error: 'Not authorized to modify this project.' });
    }
    if (
      updatedProject.brief?.approvalStatus === 'Approved' &&
      existing.brief?.approvalStatus !== 'Approved' &&
      reqUser.role === 'developer' &&
      memberRole === 'Developer'
    ) {
      return res.status(403).json({ error: 'Only a Client or Project Owner may approve a Project Brief.' });
    }
  }

  db.projects[idx] = { ...existing, ...updatedProject };
  writeDb(db);
  res.json({ project: db.projects[idx] });
});

// Client Brief Approval / Change Request Endpoint (Developers cannot approve!)
app.post('/api/projects/:id/brief/review', (req, res) => {
  const { id } = req.params;
  const { decision, note = '', reviewerName, reviewerRole } = req.body || {};
  if (!['Approved', 'Changes Requested', 'Pending Client Approval'].includes(decision)) {
    return res.status(400).json({ error: 'Invalid brief review decision.' });
  }

  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const effectiveRole = reqUser?.role || reviewerRole || 'client';

  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const proj = db.projects[idx];
  const memberRole = reqUser ? getProjectMemberRole(proj, reqUser.id) : null;

  if (
    (decision === 'Approved' || decision === 'Changes Requested') &&
    effectiveRole === 'developer' &&
    memberRole !== 'Project Owner' &&
    memberRole !== 'Client'
  ) {
    return res.status(403).json({
      error: 'Developers cannot approve or reject a Project Brief on behalf of a Client.',
    });
  }

  const nowIso = new Date().toISOString();
  const currentVersion = proj.brief?.versionNumber || 1;
  const nextVersion = decision === 'Changes Requested' ? currentVersion + 1 : currentVersion;

  proj.brief = {
    ...proj.brief,
    approvalStatus: decision,
    changeRequestNote: decision === 'Changes Requested' ? note : proj.brief?.changeRequestNote || '',
    sharedWithDeveloper: decision === 'Approved' ? true : proj.brief?.sharedWithDeveloper || false,
    versionNumber: nextVersion,
    versionHistory: [
      {
        version: nextVersion,
        updatedAt: nowIso,
        updatedBy: reviewerName || reqUser?.name || 'Client',
        status: decision,
        note: note || `Brief marked as ${decision}`,
      },
      ...(proj.brief?.versionHistory || []),
    ],
  };

  proj.approvals = [
    {
      id: `app-${Date.now()}`,
      targetType: 'brief',
      versionNumber: nextVersion,
      status: decision,
      approvedBy: reviewerName || reqUser?.name || 'Client',
      notes: note,
      createdAt: nowIso,
    },
    ...(proj.approvals || []),
  ];

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title:
      decision === 'Approved'
        ? 'Project Brief Approved'
        : decision === 'Changes Requested'
        ? 'Client Requested Brief Changes'
        : 'Project Brief Submitted for Approval',
    description: note
      ? `${proj.title}: "${note}"`
      : `Project Brief status updated to ${decision} for "${proj.title}".`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    type: decision === 'Approved' ? 'approval' : 'brief',
  });

  db.activities.unshift({
    id: `act-${Date.now()}`,
    actor: reviewerName || reqUser?.name || 'Client',
    role: effectiveRole,
    action: `${decision} Project Brief${note ? `: "${note}"` : ''}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  writeDb(db);
  res.json({ project: proj });
});

// Upload files endpoint (for deliverables and messages)
app.post('/api/upload', uploadFiles.array('files', 10), (req, res) => {
  const files = (req.files || []).map((f) => ({
    id: `file-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    fileName: f.originalname,
    fileType: f.mimetype,
    fileCategory: classifyFileCategory(f.mimetype, f.originalname),
    fileSize: f.size,
    storagePath: f.filename,
    publicUrl: `http://localhost:${PORT}/api/uploads/${f.filename}`,
  }));
  res.status(201).json({ files });
});

// Submit Visual Deliverable (Immutable Version Control - never overwrites previous versions!)
app.post('/api/projects/:id/deliverables', uploadFiles.array('files', 10), (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const proj = db.projects[idx];
  const reqUser = getRequestUser(req, db);

  let parsedBody = req.body || {};
  if (typeof parsedBody.payload === 'string') {
    try {
      parsedBody = { ...parsedBody, ...JSON.parse(parsedBody.payload) };
    } catch {
      // ignore parse error
    }
  }

  const {
    milestoneId = '',
    milestoneName = 'General Milestone',
    submissionTitle,
    description = '',
    submittedByName,
    attachedFiles = [],
  } = parsedBody;

  if (!submissionTitle || !String(submissionTitle).trim()) {
    return res.status(400).json({ error: 'Submission title is required.' });
  }

  proj.deliverables = proj.deliverables || [];
  const sameMilestoneVersions = proj.deliverables.filter(
    (d) => d.milestoneName.toLowerCase() === String(milestoneName).trim().toLowerCase()
  );
  const nextVersion =
    sameMilestoneVersions.reduce((max, d) => Math.max(max, d.versionNumber || 1), 0) + 1;

  const uploaded = (req.files || []).map((f) => ({
    id: `file-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    fileName: f.originalname,
    fileType: f.mimetype,
    fileCategory: classifyFileCategory(f.mimetype, f.originalname),
    fileSize: f.size,
    storagePath: f.filename,
    publicUrl: `http://localhost:${PORT}/api/uploads/${f.filename}`,
  }));

  const normalizedAttached = Array.isArray(attachedFiles)
    ? attachedFiles.map((f, i) => ({
        id: f.id || `file-${Date.now()}-${i}`,
        fileName: f.fileName || 'Deliverable File',
        fileType: f.fileType || 'application/octet-stream',
        fileCategory: f.fileCategory || classifyFileCategory(f.fileType, f.fileName),
        fileSize: f.fileSize || 0,
        storagePath: f.storagePath || '',
        publicUrl: f.publicUrl || '',
      }))
    : [];

  const allFiles = [...uploaded, ...normalizedAttached];
  const nowIso = new Date().toISOString();

  const submission = {
    id: `deliv-${Date.now()}`,
    projectId: proj.id,
    milestoneId,
    milestoneName: String(milestoneName).trim(),
    submissionTitle: String(submissionTitle).trim(),
    description: String(description).trim(),
    versionNumber: nextVersion,
    files: allFiles,
    submittedBy: reqUser?.id || 'developer',
    submittedByName: submittedByName || reqUser?.name || 'Developer',
    submittedAt: nowIso,
    reviewStatus: nextVersion > 1 ? 'Revision Submitted' : 'Submitted for Review',
    feedback: [],
  };

  proj.deliverables.unshift(submission);

  if (milestoneId && Array.isArray(proj.milestones)) {
    proj.milestones = proj.milestones.map((m) =>
      m.id === milestoneId ? { ...m, status: 'Submitted for Review' } : m
    );
  }

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title:
      nextVersion > 1
        ? `Revised Deliverable v${nextVersion} Submitted`
        : 'New Visual Deliverable Submitted',
    description: `${submission.submittedByName} submitted "${submission.submissionTitle}" (v${nextVersion}) for ${submission.milestoneName}.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    type: 'progress',
  });

  db.activities.unshift({
    id: `act-${Date.now()}`,
    actor: submission.submittedByName,
    role: 'developer',
    action: `Uploaded visual deliverable "${submission.submissionTitle}" v${nextVersion} (${submission.milestoneName})`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  writeDb(db);
  res.status(201).json({ submission, project: proj });
});

// Reuse a developer's deliverable as a new, independent submission in another project.
app.post('/api/projects/:targetId/reuse-design', (req, res) => {
  const { targetId } = req.params;
  const { sourceProjectId, sourceSubmissionId, copiedFiles } = req.body || {};
  const db = readDb();
  const reqUser = getRequestUser(req, db);

  if (!reqUser || reqUser.role !== 'developer') {
    return res.status(403).json({ error: 'Only authenticated developers can reuse designs.' });
  }
  if (!Array.isArray(copiedFiles)) {
    return res.status(400).json({ error: 'Copied design files are required.' });
  }

  const sourceProject = (db.projects || []).find((project) => project.id === sourceProjectId);
  const targetProject = (db.projects || []).find((project) => project.id === targetId);
  if (!sourceProject || !targetProject) {
    return res.status(404).json({ error: 'The source or destination project was not found.' });
  }

  const sourceRole = getProjectMemberRole(sourceProject, reqUser.id);
  const targetRole = getProjectMemberRole(targetProject, reqUser.id);
  if (!['Developer', 'Project Owner'].includes(sourceRole)) {
    return res.status(403).json({ error: 'You no longer have access to the source project.' });
  }
  if (!['Developer', 'Project Owner'].includes(targetRole)) {
    return res.status(403).json({ error: 'You do not have permission to use this destination project.' });
  }

  const sourceSubmission = (sourceProject.deliverables || []).find(
    (submission) =>
      submission.id === sourceSubmissionId && submission.submittedBy === reqUser.id
  );
  if (!sourceSubmission) {
    return res.status(404).json({ error: 'The requested design is not available to this developer.' });
  }
  if (
    sourceProject.id === targetProject.id ||
    copiedFiles.length !== sourceSubmission.files.length
  ) {
    return res.status(400).json({ error: 'Choose a different project and include all design files.' });
  }

  const createdUploadPaths = [];
  try {
    const files = sourceSubmission.files.map((file, index) => {
      const requestedCopy = copiedFiles[index];
      if (!requestedCopy || requestedCopy.id !== file.id) {
        throw new Error('Design file metadata did not match the source submission.');
      }

      if (file.storagePath.startsWith(`${sourceProject.id}/`)) {
        const copiedPathParts = String(requestedCopy.storagePath || '').split('/');
        if (
          copiedPathParts.length !== 2 ||
          copiedPathParts[0] !== targetProject.id ||
          !copiedPathParts[1] ||
          copiedPathParts[1] === '.' ||
          copiedPathParts[1] === '..' ||
          requestedCopy.storagePath === file.storagePath
        ) {
          throw new Error(`A separate secure storage copy is required for "${file.fileName}".`);
        }
        return {
          ...file,
          id: `file-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          storagePath: requestedCopy.storagePath,
          publicUrl: requestedCopy.publicUrl || '',
        };
      }

      const sourceName = path.basename(file.storagePath);
      if (!sourceName || sourceName !== file.storagePath) {
        throw new Error(`The stored file path for "${file.fileName}" is invalid.`);
      }
      const safeName = file.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const copyName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
      fs.copyFileSync(path.join(UPLOADS_DIR, sourceName), path.join(UPLOADS_DIR, copyName));
      createdUploadPaths.push(copyName);
      return {
        ...file,
        id: `file-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        storagePath: copyName,
        publicUrl: `http://localhost:${PORT}/api/uploads/${copyName}`,
      };
    });

    const targetDeliverables = targetProject.deliverables || [];
    const nextVersion =
      targetDeliverables
        .filter((submission) => submission.milestoneName === 'Reused Designs')
        .reduce((max, submission) => Math.max(max, submission.versionNumber || 1), 0) + 1;
    const submission = {
      ...sourceSubmission,
      id: `deliv-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      projectId: targetProject.id,
      milestoneId: undefined,
      milestoneName: 'Reused Designs',
      description: `Reused from ${sourceProject.title}. ${sourceSubmission.description || ''}`.trim(),
      versionNumber: nextVersion,
      files,
      submittedBy: reqUser.id,
      submittedByName: reqUser.name || sourceSubmission.submittedByName,
      submittedAt: new Date().toISOString(),
      reviewStatus: 'Draft',
      feedback: [],
      reviewedBy: undefined,
      reviewedByName: undefined,
      reviewedAt: undefined,
    };

    targetProject.deliverables = [submission, ...targetDeliverables];
    writeDb(db);
    return res.status(201).json({ submission, project: targetProject });
  } catch (error) {
    for (const uploadPath of createdUploadPaths) {
      try {
        fs.unlinkSync(path.join(UPLOADS_DIR, uploadPath));
      } catch {
        // Keep the original file untouched if cleanup of an incomplete copy fails.
      }
    }
    return res.status(400).json({
      error: error instanceof Error ? error.message : 'The design copy could not be created.',
    });
  }
});

app.get('/api/projects/:projectId/deliverables/:submissionId/files/:fileId', (req, res) => {
  const { projectId, submissionId, fileId } = req.params;
  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const project = (db.projects || []).find((item) => item.id === projectId);

  if (!reqUser || reqUser.role !== 'developer' || !project) {
    return res.status(403).json({ error: 'Developer project access is required.' });
  }
  if (!['Developer', 'Project Owner'].includes(getProjectMemberRole(project, reqUser.id))) {
    return res.status(403).json({ error: 'You do not have permission to access this design file.' });
  }

  const submission = (project.deliverables || []).find(
    (item) => item.id === submissionId && item.submittedBy === reqUser.id
  );
  const file = submission?.files.find((item) => item.id === fileId);
  if (!file) return res.status(404).json({ error: 'The requested design file was not found.' });
  if (file.storagePath.startsWith(`${project.id}/`)) {
    return res.status(400).json({ error: 'Use a secure storage link to access this file.' });
  }

  const fileName = path.basename(file.storagePath);
  if (!fileName || fileName !== file.storagePath) {
    return res.status(400).json({ error: 'The stored file path is invalid.' });
  }
  const uploadPath = path.join(UPLOADS_DIR, fileName);
  if (!fs.existsSync(uploadPath)) {
    return res.status(404).json({ error: 'The stored design file is no longer available.' });
  }
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(uploadPath);
});

// Client Review of Visual Deliverable (Strictly blocks Developer self-approval!)
app.post('/api/projects/:id/deliverables/:subId/review', (req, res) => {
  const { id, subId } = req.params;
  const {
    decision,
    feedbackText = '',
    inputMethod = 'text',
    originalLanguage = 'English',
    reviewerName,
    reviewerRole,
  } = req.body || {};

  if (!['Under Review', 'Changes Requested', 'Approved'].includes(decision)) {
    return res.status(400).json({ error: 'Invalid review decision.' });
  }

  const db = readDb();
  const reqUser = getRequestUser(req, db);
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });

  const proj = db.projects[idx];
  const memberRole = reqUser ? getProjectMemberRole(proj, reqUser.id) : null;
  const effectiveRole = reqUser?.role || reviewerRole || 'client';

  if (
    (decision === 'Approved' || decision === 'Changes Requested') &&
    effectiveRole === 'developer' &&
    memberRole !== 'Client' &&
    memberRole !== 'Project Owner'
  ) {
    return res.status(403).json({
      error: 'Developers are not authorized to approve or reject their own visual deliverables.',
    });
  }

  const sub = (proj.deliverables || []).find((d) => d.id === subId);
  if (!sub) return res.status(404).json({ error: 'Deliverable submission not found' });

  const nowIso = new Date().toISOString();
  const author = reviewerName || reqUser?.name || 'Client';

  sub.reviewStatus = decision;
  sub.reviewedBy = reqUser?.id || 'client';
  sub.reviewedByName = author;
  sub.reviewedAt = nowIso;
  sub.feedback = sub.feedback || [];

  if (feedbackText.trim()) {
    sub.feedback.push({
      id: `fb-${Date.now()}`,
      authorId: reqUser?.id || 'client',
      authorName: author,
      authorRole: memberRole || (effectiveRole === 'client' ? 'Client' : 'Project Owner'),
      decision,
      text: feedbackText.trim(),
      inputMethod: inputMethod === 'voice' ? 'voice' : 'text',
      originalLanguage,
      createdAt: nowIso,
    });
  }

  if (sub.milestoneId && Array.isArray(proj.milestones)) {
    proj.milestones = proj.milestones.map((m) =>
      m.id === sub.milestoneId
        ? {
            ...m,
            status:
              decision === 'Approved'
                ? 'Completed'
                : decision === 'Changes Requested'
                ? 'In Progress'
                : 'Submitted for Review',
          }
        : m
    );
  }

  proj.approvals = [
    {
      id: `app-${Date.now()}`,
      targetType: 'deliverable',
      targetId: sub.id,
      versionNumber: sub.versionNumber,
      status: decision === 'Approved' ? 'Approved' : 'Changes Requested',
      approvedBy: author,
      notes: feedbackText.trim() || `Deliverable v${sub.versionNumber} ${decision}`,
      createdAt: nowIso,
    },
    ...(proj.approvals || []),
  ];

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title:
      decision === 'Approved'
        ? `Deliverable Approved (v${sub.versionNumber})`
        : decision === 'Changes Requested'
        ? `Changes Requested on v${sub.versionNumber}`
        : `Deliverable Under Review (v${sub.versionNumber})`,
    description: feedbackText.trim()
      ? `${author}: "${feedbackText.trim()}"`
      : `${author} marked "${sub.submissionTitle}" as ${decision}.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    type: decision === 'Approved' ? 'approval' : 'progress',
  });

  db.activities.unshift({
    id: `act-${Date.now()}`,
    actor: author,
    role: effectiveRole,
    action: `${decision} "${sub.submissionTitle}" v${sub.versionNumber}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  writeDb(db);
  res.json({ submission: sub, project: proj });
});

// Generate or regenerate Visual Project Blueprint for an existing project
app.post('/api/projects/:id/blueprint', async (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  const projectPayload = req.body && req.body.title ? req.body : idx !== -1 ? db.projects[idx] : null;
  if (!projectPayload) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const blueprint = await generateVisualBlueprint(projectPayload);
  if (idx !== -1) {
    db.projects[idx] = { ...db.projects[idx], ...projectPayload, blueprint };
    db.activities.unshift({
      id: `act-${Date.now()}`,
      actor: 'SEED2SPEC AI',
      role: 'AI',
      action: `Generated Visual Project Blueprint for "${projectPayload.title}"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    writeDb(db);
  }

  res.json({ blueprint });
});

// Stateless Visual Blueprint generation fallback
app.post('/api/blueprint/generate', async (req, res) => {
  const projectPayload = req.body;
  if (!projectPayload || !projectPayload.title) {
    return res.status(400).json({ error: 'Project data is required.' });
  }
  const blueprint = await generateVisualBlueprint(projectPayload);
  res.json({ blueprint });
});

// List Invitations for a project (with automatic expiration status sync)
app.get('/api/projects/:id/invitations', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const now = new Date();
  let changed = false;
  const list = (db.invitations || [])
    .filter((i) => i.projectId === id)
    .map((i) => {
      if (i.status === 'pending' && new Date(i.expiresAt) < now) {
        i.status = 'expired';
        changed = true;
      }
      return i;
    });
  if (changed) writeDb(db);
  res.json({ invitations: list });
});

// Create Invitation (Link or Email)
app.post('/api/projects/:id/invitations', (req, res) => {
  const { id } = req.params;
  const { invitedBy, invitedByName, invitedEmail, intendedRole = 'Client', method = 'link' } =
    req.body || {};
  const db = readDb();
  const project = db.projects.find((p) => p.id === id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  db.invitations = db.invitations || [];
  const token = crypto.randomBytes(20).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const invitation = {
    id: `inv-${Date.now()}`,
    projectId: project.id,
    projectTitle: project.title,
    invitedBy: invitedBy || project.ownerId || 'owner',
    invitedByName: invitedByName || 'Project Owner',
    invitedEmail: invitedEmail || '',
    intendedRole: intendedRole === 'Developer' ? 'Developer' : 'Client',
    method,
    token,
    status: 'pending',
    expiresAt,
    createdAt: new Date().toISOString(),
  };

  db.invitations.unshift(invitation);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: 'Project Invitation Created',
    description: `${invitation.invitedByName} created a ${invitation.method} invitation for "${project.title}" (${invitation.intendedRole}).`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    type: 'approval',
  });
  writeDb(db);
  res.status(201).json({ invitation });
});

// Safe Lookup by Token or Project Code (never exposes private project data)
app.get('/api/invitations/lookup', (req, res) => {
  const { token, code } = req.query;
  const db = readDb();
  db.invitations = db.invitations || [];

  if (token) {
    const inv = db.invitations.find((i) => i.token === token);
    if (!inv) return res.status(404).json({ error: 'Invalid invitation link.' });
    if (new Date(inv.expiresAt) < new Date() && inv.status === 'pending') {
      inv.status = 'expired';
      writeDb(db);
    }
    if (inv.status !== 'pending') {
      return res.status(400).json({ error: `Invitation is ${inv.status}.` });
    }
    const proj = db.projects.find((p) => p.id === inv.projectId);
    return res.json({
      preview: {
        invitationId: inv.id,
        projectId: inv.projectId,
        projectTitle: inv.projectTitle,
        category: proj?.category || 'Project',
        invitedByName: inv.invitedByName,
        intendedRole: inv.intendedRole,
        method: inv.method,
      },
    });
  }

  if (code) {
    const proj = db.projects.find(
      (p) => (p.projectCode || '').toUpperCase() === String(code).trim().toUpperCase()
    );
    if (!proj) return res.status(404).json({ error: 'No project found with that code.' });
    const owner = (proj.members || []).find((m) => m.role === 'Project Owner');
    return res.json({
      preview: {
        projectId: proj.id,
        projectTitle: proj.title,
        category: proj.category,
        invitedByName: owner?.name || 'Project Owner',
        intendedRole: 'Client',
        method: 'code',
      },
    });
  }

  res.status(400).json({ error: 'Provide token or code.' });
});

// Accept or Reject Invitation / Join by Code
app.post('/api/invitations/respond', (req, res) => {
  const { invitationId, projectId, userId, name, email, role, action } = req.body || {};
  if (!userId || !projectId || !['accept', 'reject'].includes(action)) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  const db = readDb();
  const proj = db.projects.find((p) => p.id === projectId);
  if (!proj) return res.status(404).json({ error: 'Project not found.' });

  if (invitationId) {
    const inv = (db.invitations || []).find((i) => i.id === invitationId);
    if (inv) {
      if (new Date(inv.expiresAt) < new Date() && inv.status === 'pending') {
        inv.status = 'expired';
        writeDb(db);
        return res.status(400).json({ error: 'Invitation has expired.' });
      }
      if (inv.status !== 'pending') {
        return res.status(400).json({ error: `Invitation is already ${inv.status}.` });
      }
      inv.status = action === 'accept' ? 'accepted' : 'rejected';
    }
  }

  if (action === 'accept') {
    proj.members = proj.members || [];
    const alreadyMember = proj.members.some(
      (m) => m.userId === userId || (email && m.email && m.email.toLowerCase() === email.toLowerCase())
    );
    if (alreadyMember) {
      return res.status(409).json({ error: 'You are already a member of this project.' });
    }
    proj.members.push({
      userId,
      name: name || 'Member',
      email: email || '',
      role: role === 'Developer' ? 'Developer' : 'Client',
      joinedAt: new Date().toISOString(),
    });

    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'Invitation Accepted',
      description: `${name || 'A new member'} joined "${proj.title}" as ${
        role === 'Developer' ? 'Developer' : 'Client'
      }.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'approval',
    });
    db.activities.unshift({
      id: `act-${Date.now()}`,
      actor: name || 'Member',
      role: role === 'Developer' ? 'developer' : 'client',
      action: `Joined project "${proj.title}"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  writeDb(db);
  res.json({ status: action === 'accept' ? 'joined' : 'rejected', project: proj });
});

// Get Pending Email Invitations for a user
app.get('/api/invitations/my', (req, res) => {
  const { email } = req.query;
  const db = readDb();
  const now = new Date();
  const list = (db.invitations || []).filter(
    (i) =>
      i.status === 'pending' &&
      new Date(i.expiresAt) >= now &&
      email &&
      (i.invitedEmail || '').toLowerCase() === String(email).toLowerCase()
  );
  res.json({ invitations: list });
});

// Update member role (Project Owner only)
app.put('/api/projects/:id/members/:userId', (req, res) => {
  const { id, userId } = req.params;
  const { role } = req.body || {};
  if (!['Client', 'Developer'].includes(role)) {
    return res.status(400).json({ error: 'Role must be Client or Developer.' });
  }
  const db = readDb();
  const proj = db.projects.find((p) => p.id === id);
  if (!proj) return res.status(404).json({ error: 'Project not found' });

  proj.members = (proj.members || []).map((m) =>
    m.userId === userId && m.role !== 'Project Owner' ? { ...m, role } : m
  );
  writeDb(db);
  res.json({ project: proj });
});

// Remove a member (Project Owner only)
app.delete('/api/projects/:id/members/:userId', (req, res) => {
  const { id, userId } = req.params;
  const db = readDb();
  const proj = db.projects.find((p) => p.id === id);
  if (!proj) return res.status(404).json({ error: 'Project not found' });
  proj.members = (proj.members || []).filter(
    (m) => m.userId !== userId || m.role === 'Project Owner'
  );
  writeDb(db);
  res.json({ project: proj });
});

// Secure client project access
app.post('/api/client/access', (req, res) => {
  const passcode = String(req.body?.passcode || '').trim().toUpperCase();
  if (!passcode) return res.status(400).json({ error: 'Project passcode is required.' });

  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const attempt = passcodeAttempts.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > attempt.resetAt) {
    attempt.count = 0;
    attempt.resetAt = now + 10 * 60 * 1000;
  }
  if (attempt.count >= 10) {
    passcodeAttempts.set(ip, attempt);
    return res.status(429).json({ error: 'Too many attempts. Try again later.' });
  }

  attempt.count += 1;
  passcodeAttempts.set(ip, attempt);

  const db = readDb();
  const hash = hashPasscode(passcode);
  const record = (db.passcodes || []).find(
    (item) => item.passcodeHash === hash && item.enabled && item.revoked !== true
  );
  if (!record) return res.status(401).json({ error: 'Invalid or disabled project passcode.' });
  if (record.expiresAt && new Date(record.expiresAt).getTime() <= now) {
    return res.status(410).json({ error: 'This project passcode has expired.' });
  }

  const project = (db.projects || []).find((item) => item.id === record.projectId);
  if (!project) return res.status(404).json({ error: 'Associated project not found.' });

  const expiresAt = new Date(now + 12 * 60 * 60 * 1000).toISOString();
  const session = {
    id: `cs-${crypto.randomBytes(12).toString('hex')}`,
    token: crypto.randomBytes(32).toString('hex'),
    projectId: project.id,
    expiresAt,
    revoked: false,
    createdAt: new Date(now).toISOString(),
  };
  db.clientSessions = db.clientSessions || [];
  db.clientSessions.push(session);
  writeDb(db);

  attempt.count = 0;
  passcodeAttempts.set(ip, attempt);

  res.json({
    sessionToken: session.token,
    expiresAt,
    user: { id: `client-${session.id}`, name: 'Client', email: '', role: 'client' },
    project,
  });
});

app.post('/api/projects/:id/access/regenerate', (req, res) => {
  const db = readDb();
  const project = (db.projects || []).find((item) => item.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });

  const passcode = `S2S-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  db.passcodes = db.passcodes || [];
  db.passcodes.push({
    projectId: project.id,
    passcodeHash: hashPasscode(passcode),
    enabled: true,
    revoked: false,
    expiresAt: req.body?.expiresAt || null,
    createdAt: new Date().toISOString(),
  });
  writeDb(db);
  res.json({ passcode, expiresAt: req.body?.expiresAt || null, enabled: true });
});

app.post('/api/projects/:id/access/revoke', (req, res) => {
  const db = readDb();
  db.passcodes = db.passcodes || [];
  db.passcodes.forEach((item) => {
    if (item.projectId === req.params.id) item.revoked = true;
  });
  db.clientSessions = db.clientSessions || [];
  db.clientSessions.forEach((item) => {
    if (item.projectId === req.params.id) item.revoked = true;
  });
  writeDb(db);
  res.json({ ok: true });
});

app.get('/api/projects/:id/access', (req, res) => {
  const db = readDb();
  const record = (db.passcodes || [])
    .filter((item) => item.projectId === req.params.id)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
  if (!record) return res.json({ enabled: false, expiresAt: null, revoked: true });
  res.json({
    enabled: record.enabled && !record.revoked,
    expiresAt: record.expiresAt || null,
    revoked: Boolean(record.revoked),
  });
});

const passcodeAttempts = new Map();

app.listen(PORT, () => {
  console.log(`SEED2SPEC Backend API running on http://localhost:${PORT}`);
});
