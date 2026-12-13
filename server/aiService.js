/**
 * SEED2SPEC AI Requirement & Visual Blueprint Intelligence Service
 * Uses Google Gemini API when GEMINI_API_KEY is configured in server/.env,
 * and falls back to a dynamic domain-aware heuristic analyzer when running without an API key.
 */

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGeminiJson(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    console.warn('Gemini API fallback triggered:', err.message);
    return null;
  }
}

function extractSentences(text) {
  return String(text || '')
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);
}

function detectKeywords(text) {
  const lower = String(text || '').toLowerCase();
  return {
    hasAuth: /login|sign\s*in|sign\s*up|auth|register|account|otp|sso|role/.test(lower),
    hasPayment: /pay|payment|upi|stripe|razorpay|card|checkout|billing|subscription|invoice|price/.test(lower),
    hasTracking: /track|live|gps|map|eta|location|delivery|status|real-?time/.test(lower),
    hasNotification: /notif|alert|email|sms|push|reminder/.test(lower),
    hasAdmin: /admin|moderator|staff|dashboard|manage|analytics|report/.test(lower),
    hasSearch: /search|filter|browse|discover|catalog|nearby|list|feed/.test(lower),
    hasChat: /chat|message|support|comment|review|feedback/.test(lower),
    hasBooking: /book|schedule|appointment|slot|reserve|calendar/.test(lower),
    hasUpload: /upload|file|document|photo|image|video|media|pdf/.test(lower),
    hasAI: /ai|ml|recommend|predict|smart|automat|analy/.test(lower),
    hasVaguePerf: /fast|quick|easy|simple|smooth|best|user-friendly|scalable|good/.test(lower),
  };
}

async function analyzeProjectRequest({
  title,
  category,
  description,
  targetAudience,
  mainObjective,
  preferredLanguage = 'English',
  technicalPreferences = '',
}) {
  const geminiPrompt = `You are SEED2SPEC, an expert software specification architect.
Analyze this software project request and return ONLY valid JSON with these exact keys:
- "requirements": array of { id, title, statement, status: "confirmed"|"unclear"|"missing", explanation, category } (include both functional and non-functional requirements; mark vague adjectives like "fast/easy" as "unclear" and omitted critical flows as "missing")
- "flags": array of { id, type: "green"|"red"|"missing", label, sentence, reason, question, resolved: boolean }
- "clarifications": array of { id, requirementId, question, options: string[], answered: false }
- "recommendations": array of { id, title, description, whyUseful, priority: "Essential"|"Optional", status: "pending" }
- "conflicts": array of { id, reqAId, reqAText, reqBId, reqBText, explanation, aiQuestion, resolved: false } (only if genuine ambiguity/conflict exists, otherwise [])
- "dependencies": array of { id, title, dependsOn: string[], description, scopeImpact }

Do NOT invent unrelated domain features. Ground everything strictly in the client's input.
Project Title: ${title}
Category: ${category}
Preferred Language: ${preferredLanguage}
Technical Preferences: ${technicalPreferences || 'None specified'}
Description: ${description}
Target Audience: ${targetAudience}
Main Objective: ${mainObjective}`;

  const geminiResult = await callGeminiJson(geminiPrompt);
  if (geminiResult && Array.isArray(geminiResult.requirements)) {
    return {
      requirements: geminiResult.requirements,
      flags: geminiResult.flags || [],
      clarifications: geminiResult.clarifications || [],
      recommendations: geminiResult.recommendations || [],
      conflicts: geminiResult.conflicts || [],
      dependencies: geminiResult.dependencies || [],
      aiMode: 'gemini-live',
    };
  }

  // Dynamic heuristic analyzer grounded in the client's actual input
  const idPrefix = `ai-${Date.now()}`;
  const combined = `${title} ${description} ${mainObjective} ${technicalPreferences}`;
  const kw = detectKeywords(combined);
  const sentences = extractSentences(description);

  const requirements = [];
  const flags = [];
  const clarifications = [];
  const recommendations = [];
  const conflicts = [];
  const dependencies = [];

  // Extract confirmed functional requirements from client's own sentences
  if (sentences.length > 0) {
    sentences.slice(0, 3).forEach((sent, idx) => {
      requirements.push({
        id: `${idPrefix}-req-${idx + 1}`,
        title: sent.length > 62 ? `${sent.slice(0, 59)}...` : sent,
        statement: sent,
        status: 'confirmed',
        explanation: 'Explicitly described in the client project submission.',
        category: idx === 0 ? 'Core Functional' : 'Functional',
      });
    });
  } else {
    requirements.push({
      id: `${idPrefix}-req-1`,
      title: `Core ${category} capability for ${title}`,
      statement: description.slice(0, 110),
      status: 'confirmed',
      explanation: 'Primary product purpose stated by the client.',
      category: 'Core Functional',
    });
  }

  requirements.push({
    id: `${idPrefix}-req-aud`,
    title: `Target user support: ${targetAudience}`,
    statement: targetAudience,
    status: 'confirmed',
    explanation: 'Primary user group is clearly defined.',
    category: 'Target Users',
  });

  // Unclear performance / usability expectations if vague words detected
  if (kw.hasVaguePerf) {
    const perfReqId = `${idPrefix}-req-perf`;
    requirements.push({
      id: perfReqId,
      title: 'Measurable performance & usability benchmarks',
      statement: mainObjective,
      status: 'unclear',
      explanation:
        'Qualitative terms (e.g., fast, easy, smooth) need concrete response-time or SLA targets for developers.',
      category: 'Non-Functional',
    });
    flags.push({
      id: `${idPrefix}-flag-perf`,
      type: 'red',
      label: 'RED FLAG – UNCLEAR',
      sentence: sentences.find((s) => /fast|quick|easy|simple|smooth/i.test(s)) || mainObjective,
      reason: 'Subjective quality expectation lacks measurable acceptance criteria.',
      question: 'What target load time, uptime, or step count defines success?',
      resolved: false,
    });
    clarifications.push({
      id: `${idPrefix}-clar-perf`,
      requirementId: perfReqId,
      question: 'What performance & reliability target should developers build for?',
      options: [
        'Sub-2s page/screen load times',
        'High concurrency (1,000+ simultaneous users)',
        'Offline-tolerant / low-bandwidth support',
        'Standard responsive web/app performance',
      ],
      answered: false,
    });
  }

  // Green flag for clear objective
  flags.push({
    id: `${idPrefix}-flag-green`,
    type: 'green',
    label: 'GREEN FLAG – CLEAR',
    sentence: mainObjective,
    reason: 'Clear primary product objective provided for specification scoping.',
    question: 'No clarification needed — ready for specification.',
    resolved: true,
    resolutionNote: 'Confirmed from client objective.',
  });

  // Missing authentication check
  if (!kw.hasAuth) {
    const authId = `${idPrefix}-req-auth`;
    requirements.push({
      id: authId,
      title: 'User authentication & access roles',
      status: 'missing',
      explanation: 'Sign-in flow, registration requirements, and permission roles were not specified.',
      category: 'Security & Auth',
    });
    flags.push({
      id: `${idPrefix}-flag-auth`,
      type: 'missing',
      label: 'MISSING DETAIL',
      sentence: 'Authentication and user role permissions are not specified.',
      reason: 'Developers need to know how users authenticate and what roles exist.',
      question: 'Which sign-in methods and user roles should be supported?',
      resolved: false,
    });
    clarifications.push({
      id: `${idPrefix}-clar-auth`,
      requirementId: authId,
      question: `How should ${targetAudience} access "${title}"?`,
      options: [
        'Email & Password + Role-based login',
        'Phone OTP / Passwordless Sign-in',
        'Google / OAuth Social Login',
        'Public browsing with optional account',
      ],
      answered: false,
    });
  }

  // Missing notifications / error recovery or data persistence
  if (!kw.hasNotification) {
    const notifId = `${idPrefix}-req-notif`;
    requirements.push({
      id: notifId,
      title: 'Status notifications & alerts',
      status: 'missing',
      explanation: 'No preference specified for email, SMS, or in-app status notifications.',
      category: 'Engagement',
    });
    clarifications.push({
      id: `${idPrefix}-clar-notif`,
      requirementId: notifId,
      question: 'How should users receive important activity or status updates?',
      options: [
        'In-app notifications only',
        'Email + In-app notifications',
        'Push notifications + SMS/WhatsApp',
        'Not required in MVP',
      ],
      answered: false,
    });
  }

  if (kw.hasPayment) {
    const payId = `${idPrefix}-req-pay-rules`;
    requirements.push({
      id: payId,
      title: 'Refund, cancellation & payout rules',
      statement: 'Payment flow mentioned in request',
      status: 'unclear',
      explanation: 'Payment processing is requested, but refund windows and failure-handling rules are unspecified.',
      category: 'Payments',
    });
    clarifications.push({
      id: `${idPrefix}-clar-pay`,
      requirementId: payId,
      question: 'Which payment gateways and refund policies apply?',
      options: [
        'UPI + Cards (Razorpay / Stripe)',
        'Subscription / Recurring billing only',
        'Invoice / Manual approval workflow',
        'Cards + Cash / Pay-on-delivery',
      ],
      answered: false,
    });
    dependencies.push({
      id: `${idPrefix}-dep-pay`,
      title: 'Payment & Order/Workflow State Dependency',
      dependsOn: ['User Session / Identity', 'Payment Gateway Webhook', 'Confirmation Notifications'],
      description: 'Payment completion relies on verified webhooks before marking transactions confirmed.',
      scopeImpact: 'Requires idempotent webhook handling, receipt generation, and refund state tracking.',
    });
  }

  if (kw.hasTracking) {
    dependencies.push({
      id: `${idPrefix}-dep-track`,
      title: 'Real-Time Status & Tracking Dependency',
      dependsOn: ['Status State Machine', 'Live Event Stream / Polling', 'User Permissions'],
      description: 'Live tracking requires synchronized state updates between operators and end users.',
      scopeImpact: 'Adds real-time update channel (WebSocket/SSE) and status audit history.',
    });
  }

  if (!kw.hasAdmin) {
    recommendations.push({
      id: `${idPrefix}-rec-admin`,
      title: 'Operations & Admin Control Panel',
      description: `Centralized management view to oversee ${title} users, content, and configurations.`,
      whyUseful: 'Allows your team to moderate activity and handle exceptions without engineering help.',
      priority: 'Essential',
      status: 'pending',
    });
  }

  if (!kw.hasSearch) {
    recommendations.push({
      id: `${idPrefix}-rec-search`,
      title: 'Smart Search & Filtering',
      description: 'Instant keyword search with category and status filters tailored to your core workflow.',
      whyUseful: 'Helps users find records or items in seconds as data volume grows.',
      priority: 'Optional',
      status: 'pending',
    });
  }

  recommendations.push({
    id: `${idPrefix}-rec-audit`,
    title: 'Activity Audit Log & Analytics',
    description: 'Track key user actions, conversion funnels, and system health metrics.',
    whyUseful: 'Gives stakeholders clear visibility into adoption and bottlenecks after launch.',
    priority: 'Optional',
    status: 'pending',
  });

  if (kw.hasPayment && !kw.hasAuth) {
    conflicts.push({
      id: `${idPrefix}-conf-1`,
      reqAId: `${idPrefix}-req-1`,
      reqAText: 'Requirement A: Users can transact or complete paid workflows.',
      reqBId: `${idPrefix}-req-auth`,
      reqBText: 'Requirement B: No user authentication or identity verification is defined.',
      explanation:
        'Handling payments or personal transactions without verified user accounts creates security and receipt-history ambiguity.',
      aiQuestion: 'Should user sign-in be mandatory before payment, or should guest checkout with email/OTP be allowed?',
      resolved: false,
    });
  }

  if (dependencies.length === 0) {
    dependencies.push({
      id: `${idPrefix}-dep-core`,
      title: `${title} Core Data & Access Dependency`,
      dependsOn: ['Role & Access Rules', 'Primary Domain Workflow', 'Validation & Error Handling'],
      description: `Core ${category} screens depend on finalized data models and user access rules.`,
      scopeImpact: 'Clarifying roles and data fields early prevents rework across frontend and API layers.',
    });
  }

  return {
    aiMode: 'heuristic-nlp',
    requirements,
    flags,
    clarifications,
    recommendations,
    conflicts,
    dependencies,
  };
}

async function discoverProjectIdeas({ goal, audience, problem, solutionType, features }) {
  const prompt = `You are SEED2SPEC's Guided Idea Discovery assistant.
Based on the user's discovery answers, propose 3 distinct, practical software product concepts in JSON:
{ "ideas": [ { "title": string, "tagline": string, "description": string, "category": string, "features": string[], "recommendedStack": string } ] }
Goal: ${goal}
Audience: ${audience}
Problem: ${problem}
Solution Type: ${solutionType}
Imagined Features: ${features || 'None specified'}`;

  const geminiResult = await callGeminiJson(prompt);
  if (geminiResult && Array.isArray(geminiResult.ideas) && geminiResult.ideas.length > 0) {
    return { ideas: geminiResult.ideas, aiMode: 'gemini-live' };
  }

  const userFeats = String(features || '')
    .split(/,|\n/)
    .map((f) => f.trim())
    .filter(Boolean);

  const shortGoal = goal.trim() || 'streamline user workflows';
  const shortAudience = audience.trim() || 'target users';
  const shortProblem = problem.trim() || 'fragmented manual processes';

  return {
    aiMode: 'heuristic-nlp',
    ideas: [
      {
        title: `${solutionType === 'Mobile Application' ? 'Mobile' : 'Unified'} ${shortGoal.split(' ').slice(0, 3).join(' ')} Platform`,
        tagline: `Built for ${shortAudience}`,
        description: `A streamlined ${solutionType.toLowerCase()} designed to help ${shortAudience} overcome "${shortProblem}" and ${shortGoal.toLowerCase()}.`,
        category: solutionType,
        features: [
          ...(userFeats.length ? userFeats.slice(0, 2) : ['Guided onboarding flow', 'Self-service action hub']),
          'Real-time status tracking',
          'Automated notifications',
        ],
        recommendedStack: solutionType === 'Mobile Application' ? 'React Native / Expo + Node API' : 'React + TypeScript + REST API',
      },
      {
        title: `Smart ${shortGoal.split(' ').slice(0, 2).join(' ')} Assistant & Portal`,
        tagline: 'AI-assisted workflow automation',
        description: `An intelligent ${solutionType.toLowerCase()} that directly addresses "${shortProblem}" with guided workflows, smart reminders, and a clear overview dashboard for ${shortAudience}.`,
        category: solutionType,
        features: [
          'Intelligent intake & matching',
          'Role-based workspace dashboard',
          ...(userFeats.length ? userFeats.slice(0, 1) : ['Actionable analytics & export']),
          'In-app collaboration & feedback',
        ],
        recommendedStack: 'React + Express + PostgreSQL / Gemini AI',
      },
    ],
  };
}

async function generateVisualBlueprint(project) {
  const confirmedReqs = (project.requirements || []).filter((r) => r.status === 'confirmed');
  const pendingReqs = (project.requirements || []).filter((r) => r.status !== 'confirmed');
  const acceptedRecs = (project.recommendations || []).filter(
    (r) => r.status === 'accepted' || r.status === 'modified'
  );
  const answeredClarifications = (project.clarifications || []).filter((c) => c.answered);

  const geminiPrompt = `You are SEED2SPEC, generating a dynamic Visual Project Blueprint for a software project.
Strictly base the blueprint on the actual project requirements, client clarification answers, and accepted recommendations below.
NEVER invent unrelated domain features or hardcode a generic food-delivery flow unless the project itself is food delivery.
Clearly distinguish client-confirmed items ("confirmed") from AI-proposed technical/UX assumptions ("ai-proposed").

Project Title: ${project.title}
Category: ${project.category}
Raw Request: ${project.rawRequest}
Target Audience: ${project.targetAudience}
Main Objective: ${project.mainObjective}
Technical Preferences: ${project.technicalPreferences || 'None specified by client'}

Confirmed Requirements:
${confirmedReqs.map((r) => `- ${r.title}: ${r.explanation}`).join('\n') || '- None yet'}

Unclear / Missing Requirements:
${pendingReqs.map((r) => `- [${r.status}] ${r.title}: ${r.explanation}`).join('\n') || '- None'}

Client Clarification Answers:
${answeredClarifications.map((c) => `- Q: ${c.question} -> A: ${c.selectedAnswer || c.customAnswer}`).join('\n') || '- None yet'}

Accepted Recommendations:
${acceptedRecs.map((r) => `- ${r.title}${r.modifiedNote ? ` (${r.modifiedNote})` : ''}: ${r.description}`).join('\n') || '- None'}

Return ONLY valid JSON matching this schema:
{
  "overview": {
    "projectName": string,
    "objective": string,
    "targetAudience": string,
    "mainPurpose": string,
    "scopeSummary": string
  },
  "userRoles": [
    { "id": string, "name": string, "description": string, "permissions": string[], "source": "confirmed"|"ai-proposed" }
  ],
  "userJourney": [
    { "id": string, "stepNumber": number, "actor": string, "title": string, "description": string, "screenId": string, "conditionLabel": string, "source": "confirmed"|"ai-proposed" }
  ],
  "screens": [
    { "id": string, "name": string, "role": string, "purpose": string, "layoutType": "auth"|"feed"|"dashboard"|"detail"|"checkout"|"workflow"|"admin"|"profile", "keyElements": string[], "actions": string[], "linkedRequirements": string[], "source": "confirmed"|"ai-proposed" }
  ],
  "architecture": {
    "nodes": [
      { "id": string, "layer": "client"|"auth"|"api"|"data"|"integrations"|"ai", "title": string, "subtitle": string, "detail": string, "techStack": string, "source": "confirmed"|"ai-proposed" }
    ],
    "connections": [
      { "from": string, "to": string, "label": string }
    ],
    "techAssumptionsNote": string
  },
  "featureMap": {
    "nodes": [
      { "id": string, "title": string, "category": string, "description": string, "status": "confirmed"|"recommended"|"pending" }
    ],
    "edges": [
      { "from": string, "to": string, "interaction": string }
    ]
  },
  "finalProduct": {
    "summary": string,
    "endToEndOutcome": string,
    "keyCapabilities": string[],
    "assumptions": string[]
  }
}`;

  const geminiResult = await callGeminiJson(geminiPrompt);
  if (
    geminiResult &&
    geminiResult.overview &&
    Array.isArray(geminiResult.userRoles) &&
    Array.isArray(geminiResult.userJourney) &&
    Array.isArray(geminiResult.screens)
  ) {
    return {
      ...geminiResult,
      generatedAt: new Date().toISOString(),
      aiMode: 'gemini-live',
      scopeSnapshotCount: confirmedReqs.length + acceptedRecs.length,
    };
  }

  // Dynamic heuristic blueprint generator built strictly from project data
  const corpus = [
    project.title,
    project.rawRequest,
    project.mainObjective,
    project.targetAudience,
    project.technicalPreferences || '',
    ...confirmedReqs.map((r) => `${r.title} ${r.statement || ''} ${r.explanation}`),
    ...answeredClarifications.map((c) => `${c.question} ${c.selectedAnswer || ''}`),
    ...acceptedRecs.map((r) => `${r.title} ${r.description}`),
  ]
    .join(' ')
    .toLowerCase();

  const kw = detectKeywords(corpus);

  // B. Dynamic User Roles
  const userRoles = [];
  const primaryRoleName = project.targetAudience
    ? project.targetAudience.split(/,|and|for/i)[0].trim().slice(0, 32) || 'Primary User'
    : 'Primary User';

  userRoles.push({
    id: 'role-primary',
    name: primaryRoleName,
    description: `Primary end user: ${project.targetAudience}`,
    permissions: [
      ...confirmedReqs.slice(0, 3).map((r) => r.title),
      ...(acceptedRecs.slice(0, 1).map((r) => r.title)),
    ].slice(0, 4),
    source: 'confirmed',
  });

  if (/restaurant|vendor|merchant|seller|provider|doctor|instructor|teacher|host|partner/.test(corpus)) {
    const partnerLabel = /restaurant/.test(corpus)
      ? 'Restaurant Partner'
      : /doctor|clinic|patient/.test(corpus)
      ? 'Healthcare Provider'
      : /instructor|teacher|student|course/.test(corpus)
      ? 'Instructor / Mentor'
      : /seller|vendor|merchant/.test(corpus)
      ? 'Seller / Vendor'
      : 'Service Provider';
    userRoles.push({
      id: 'role-partner',
      name: partnerLabel,
      description: `Manages offerings, availability, and fulfills requests from ${primaryRoleName}.`,
      permissions: ['Manage catalog / schedule', 'Accept & update incoming requests', 'View fulfillment status'],
      source: /partner|restaurant|doctor|instructor|seller|vendor/.test(project.rawRequest.toLowerCase())
        ? 'confirmed'
        : 'ai-proposed',
    });
  }

  if (/delivery|driver|rider|courier|dispatch/.test(corpus)) {
    userRoles.push({
      id: 'role-delivery',
      name: 'Delivery Partner',
      description: 'Handles pickup, transit status updates, and final handoff.',
      permissions: ['View assigned tasks', 'Update transit status', 'Confirm completion'],
      source: /delivery|driver|rider/.test(corpus) ? 'confirmed' : 'ai-proposed',
    });
  }

  if (kw.hasAdmin || acceptedRecs.some((r) => /admin|control|dashboard/i.test(r.title))) {
    userRoles.push({
      id: 'role-admin',
      name: 'Platform Administrator',
      description: `Oversees ${project.title} configuration, users, and operational health.`,
      permissions: ['Manage user roles & access', 'Monitor system metrics', 'Resolve flagged issues'],
      source: acceptedRecs.some((r) => /admin|role/i.test(r.title)) ? 'confirmed' : 'ai-proposed',
    });
  }

  // D. Dynamic Screens (generated before Journey so Journey can link to screenIds)
  const screens = [];
  screens.push({
    id: 'scr-auth',
    name: kw.hasAuth ? 'Sign In & Onboarding' : 'Access & Onboarding',
    role: primaryRoleName,
    purpose: kw.hasAuth
      ? 'Authenticate users and initialize role-based workspace access.'
      : 'Entry point with quick onboarding (authentication method pending final confirmation).',
    layoutType: 'auth',
    keyElements: [
      `${project.title} branding`,
      kw.hasAuth ? 'Verified sign-in form' : 'Email / OTP or guest entry',
      'Role selection / quick start',
    ],
    actions: ['Sign In / Continue', 'Recover Access'],
    linkedRequirements: confirmedReqs.filter((r) => /auth|login|user/i.test(r.title)).map((r) => r.title),
    source: kw.hasAuth ? 'confirmed' : 'ai-proposed',
  });

  screens.push({
    id: 'scr-home',
    name: kw.hasSearch ? 'Discovery & Browse Hub' : `${project.title} Home Workspace`,
    role: primaryRoleName,
    purpose: `Main entry experience supporting: ${project.mainObjective}`,
    layoutType: kw.hasSearch ? 'feed' : 'dashboard',
    keyElements: [
      kw.hasSearch ? 'Search bar & smart filters' : 'Key status summary cards',
      ...confirmedReqs.slice(0, 3).map((r) => r.title),
    ],
    actions: ['Explore Items', 'Start Primary Action'],
    linkedRequirements: confirmedReqs.slice(0, 2).map((r) => r.title),
    source: 'confirmed',
  });

  screens.push({
    id: 'scr-workflow',
    name: kw.hasBooking ? 'Booking & Scheduling Flow' : 'Core Action & Detail Screen',
    role: primaryRoleName,
    purpose: confirmedReqs[0]?.title || `Executes the core ${project.category} workflow.`,
    layoutType: kw.hasBooking ? 'workflow' : 'detail',
    keyElements: [
      confirmedReqs[0]?.title || 'Primary workflow panel',
      'Configuration / input controls',
      'Confirmation summary',
    ],
    actions: ['Configure & Submit', 'Save Draft'],
    linkedRequirements: confirmedReqs.slice(0, 2).map((r) => r.title),
    source: 'confirmed',
  });

  if (kw.hasPayment) {
    screens.push({
      id: 'scr-checkout',
      name: 'Payment & Confirmation',
      role: primaryRoleName,
      purpose: 'Secure checkout, summary breakdown, and transaction receipt.',
      layoutType: 'checkout',
      keyElements: ['Itemized summary', 'Payment method selector', 'Instant confirmation state'],
      actions: ['Pay & Confirm', 'Download Receipt'],
      linkedRequirements: confirmedReqs.filter((r) => /pay|checkout|order/i.test(r.title)).map((r) => r.title),
      source: 'confirmed',
    });
  }

  if (kw.hasTracking || kw.hasNotification) {
    screens.push({
      id: 'scr-status',
      name: kw.hasTracking ? 'Live Status & Tracking' : 'Activity & Notifications',
      role: primaryRoleName,
      purpose: 'Real-time progress timeline and status updates after action submission.',
      layoutType: 'workflow',
      keyElements: ['Step-by-step progress timeline', 'Live ETA / status badge', 'Support / Q&A link'],
      actions: ['Track Updates', 'Contact Support'],
      linkedRequirements: confirmedReqs.filter((r) => /track|order|notif/i.test(r.title)).map((r) => r.title),
      source: kw.hasTracking ? 'confirmed' : 'ai-proposed',
    });
  }

  if (userRoles.some((r) => r.id === 'role-partner' || r.id === 'role-admin')) {
    screens.push({
      id: 'scr-admin',
      name: userRoles.some((r) => r.id === 'role-partner')
        ? 'Partner & Operations Dashboard'
        : 'Admin Management Dashboard',
      role: userRoles.find((r) => r.id === 'role-partner' || r.id === 'role-admin')?.name || 'Admin',
      purpose: 'Manage incoming requests, operational metrics, and content/permissions.',
      layoutType: 'admin',
      keyElements: ['KPI overview metrics', 'Active queue / approvals table', 'Role & configuration controls'],
      actions: ['Approve / Update Status', 'Export Report'],
      linkedRequirements: acceptedRecs.slice(0, 2).map((r) => r.title),
      source: 'ai-proposed',
    });
  }

  // C. Dynamic User Journey Flowchart (strictly tied to screens & requirements)
  const userJourney = [];
  let stepNum = 1;
  userJourney.push({
    id: 'step-1',
    stepNumber: stepNum++,
    actor: primaryRoleName,
    title: `Open ${project.title}`,
    description: `${primaryRoleName} launches the ${project.category.toLowerCase()} and completes onboarding.`,
    screenId: 'scr-auth',
    conditionLabel: kw.hasAuth ? 'Authenticated' : 'Entry',
    source: 'confirmed',
  });

  userJourney.push({
    id: 'step-2',
    stepNumber: stepNum++,
    actor: primaryRoleName,
    title: kw.hasSearch ? 'Discover & Filter Options' : 'Review Workspace Overview',
    description: confirmedReqs[1]?.title || `Browse core capabilities aligned with: ${project.mainObjective}`,
    screenId: 'scr-home',
    conditionLabel: 'Active Session',
    source: 'confirmed',
  });

  userJourney.push({
    id: 'step-3',
    stepNumber: stepNum++,
    actor: primaryRoleName,
    title: confirmedReqs[0]?.title || 'Execute Core Action',
    description: confirmedReqs[0]?.explanation || 'User completes the primary workflow defined in the project brief.',
    screenId: 'scr-workflow',
    conditionLabel: 'Core Workflow',
    source: 'confirmed',
  });

  if (kw.hasPayment) {
    userJourney.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      actor: primaryRoleName,
      title: 'Complete Payment & Confirmation',
      description: 'User reviews summary, completes payment, and receives verified confirmation.',
      screenId: 'scr-checkout',
      conditionLabel: 'Verified Tx',
      source: 'confirmed',
    });
  }

  if (userRoles.some((r) => r.id === 'role-partner')) {
    const partnerName = userRoles.find((r) => r.id === 'role-partner')?.name || 'Partner';
    userJourney.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      actor: partnerName,
      title: 'Review & Fulfill Request',
      description: `${partnerName} receives the request in the partner dashboard and begins fulfillment.`,
      screenId: 'scr-admin',
      conditionLabel: 'Fulfillment',
      source: 'ai-proposed',
    });
  }

  if (kw.hasTracking || kw.hasNotification) {
    userJourney.push({
      id: `step-${stepNum}`,
      stepNumber: stepNum++,
      actor: primaryRoleName,
      title: kw.hasTracking ? 'Track Progress Until Completion' : 'Receive Status Confirmation',
      description: 'System keeps stakeholders informed with milestone updates and completion confirmation.',
      screenId: 'scr-status',
      conditionLabel: 'Completed',
      source: kw.hasTracking ? 'confirmed' : 'ai-proposed',
    });
  }

  // E. System Architecture
  const hasClientStack = Boolean(project.technicalPreferences && project.technicalPreferences.trim());
  const archNodes = [
    {
      id: 'arch-client',
      layer: 'client',
      title: project.category === 'Mobile Application' ? 'Client Mobile App' : 'Client Web Application',
      subtitle: `${primaryRoleName} Interface`,
      detail: `Responsive ${project.category} UI rendering ${screens.length} core screens for ${project.targetAudience}.`,
      techStack: hasClientStack
        ? project.technicalPreferences
        : project.category === 'Mobile Application'
        ? 'Proposed: React Native / Flutter'
        : 'Proposed: React + TypeScript + Tailwind',
      source: hasClientStack ? 'confirmed' : 'ai-proposed',
    },
    {
      id: 'arch-auth',
      layer: 'auth',
      title: 'Identity & Access Control',
      subtitle: `${userRoles.length} Role Profiles`,
      detail: 'Manages user registration, session tokens, and role-based permissions.',
      techStack: kw.hasAuth ? 'Confirmed Auth Policy' : 'Proposed: JWT / OAuth2',
      source: kw.hasAuth ? 'confirmed' : 'ai-proposed',
    },
    {
      id: 'arch-api',
      layer: 'api',
      title: 'Application API & Business Logic',
      subtitle: 'Core Workflow Engine',
      detail: `Processes ${confirmedReqs.length} confirmed requirements, validations, and role workflows.`,
      techStack: 'Proposed: Node.js / Express REST API',
      source: 'ai-proposed',
    },
    {
      id: 'arch-db',
      layer: 'data',
      title: 'Primary Database & Persistence',
      subtitle: 'Structured Domain Store',
      detail: `Stores users, ${project.title} domain entities, activity logs, and audit history.`,
      techStack: 'Proposed: PostgreSQL',
      source: 'ai-proposed',
    },
  ];

  const archConnections = [
    { from: 'arch-client', to: 'arch-auth', label: 'Authenticates' },
    { from: 'arch-client', to: 'arch-api', label: 'HTTPS / JSON' },
    { from: 'arch-auth', to: 'arch-api', label: 'Verifies Role' },
    { from: 'arch-api', to: 'arch-db', label: 'Reads / Writes' },
  ];

  if (kw.hasPayment || kw.hasTracking || kw.hasNotification) {
    const services = [
      kw.hasPayment ? 'Payment Gateway' : null,
      kw.hasTracking ? 'Maps / Geolocation' : null,
      kw.hasNotification ? 'Push / Email Alerts' : null,
    ].filter(Boolean);
    archNodes.push({
      id: 'arch-ext',
      layer: 'integrations',
      title: 'External Integrations',
      subtitle: services.join(' • '),
      detail: 'Third-party service providers connected via secure webhooks and SDKs.',
      techStack: services.join(', '),
      source: kw.hasPayment ? 'confirmed' : 'ai-proposed',
    });
    archConnections.push({ from: 'arch-api', to: 'arch-ext', label: 'API / Webhooks' });
  }

  if (kw.hasAI) {
    archNodes.push({
      id: 'arch-ai',
      layer: 'ai',
      title: 'AI Intelligence Service',
      subtitle: 'Recommendations & Analysis',
      detail: 'Generates intelligent insights, matching, or automated classification.',
      techStack: 'Proposed: Gemini / LLM Service',
      source: 'ai-proposed',
    });
    archConnections.push({ from: 'arch-api', to: 'arch-ai', label: 'Inference' });
  }

  // F. Feature Interaction Map
  const featureNodes = [
    ...confirmedReqs.slice(0, 4).map((r, i) => ({
      id: `f-conf-${i}`,
      title: r.title,
      category: r.category || 'Confirmed',
      description: r.explanation,
      status: 'confirmed',
    })),
    ...acceptedRecs.slice(0, 3).map((r, i) => ({
      id: `f-rec-${i}`,
      title: r.title,
      category: 'Accepted Feature',
      description: r.description,
      status: 'recommended',
    })),
    ...pendingReqs.slice(0, 2).map((r, i) => ({
      id: `f-pend-${i}`,
      title: r.title,
      category: 'Pending Confirmation',
      description: r.explanation,
      status: 'pending',
    })),
  ];

  const featureEdges = [];
  for (let i = 0; i < featureNodes.length - 1; i++) {
    featureEdges.push({
      from: featureNodes[i].id,
      to: featureNodes[i + 1].id,
      interaction: i === 0 ? 'Triggers' : 'Feeds Data',
    });
  }

  // G. Final Expected Product
  return {
    generatedAt: new Date().toISOString(),
    aiMode: 'heuristic-nlp',
    scopeSnapshotCount: confirmedReqs.length + acceptedRecs.length,
    overview: {
      projectName: project.title,
      objective: project.mainObjective,
      targetAudience: project.targetAudience,
      mainPurpose: project.rawRequest,
      scopeSummary: `${project.category} with ${confirmedReqs.length} confirmed requirements, ${acceptedRecs.length} accepted enhancements, and ${pendingReqs.length} pending clarifications.`,
    },
    userRoles,
    userJourney,
    screens,
    architecture: {
      nodes: archNodes,
      connections: archConnections,
      techAssumptionsNote: hasClientStack
        ? `Client specified technical preferences (${project.technicalPreferences}). Unspecified infrastructure layers are marked as AI-Proposed.`
        : 'Client did not mandate a specific stack. Technology layers shown are AI-proposed recommendations open for developer review.',
    },
    featureMap: {
      nodes: featureNodes,
      edges: featureEdges,
    },
    finalProduct: {
      summary: `${project.title} delivers a ${project.category.toLowerCase()} tailored for ${project.targetAudience}, enabling ${project.mainObjective.toLowerCase()}.`,
      endToEndOutcome: `Users move seamlessly across ${userJourney.length} structured stages—from onboarding through ${confirmedReqs[0]?.title || 'core execution'} to completion—while ${userRoles.length} distinct role workflows stay synchronized.`,
      keyCapabilities: [
        ...confirmedReqs.map((r) => r.title),
        ...acceptedRecs.map((r) => `${r.title} (Recommended)`),
      ].slice(0, 6),
      assumptions: [
        ...(pendingReqs.length > 0
          ? [`${pendingReqs.length} requirement(s) still need clarification before final engineering lock.`]
          : ['All initial requirements have been confirmed by the client.']),
        ...(!hasClientStack
          ? ['Technical stack choices in the Architecture diagram are AI-proposed assumptions.']
          : []),
      ],
    },
  };
}

async function normalizeMultilingualInput({ text, preferredLanguage = 'English', context = '' }) {
  const prompt = `You are SEED2SPEC's multilingual specification translator.
Preserve technical terminology (APIs, payment modes, auth, UI components, metrics).
Input text: "${text}"
Preferred output language for client-facing responses: ${preferredLanguage}
Context: ${context}

Return ONLY valid JSON:
{
  "detectedLanguage": string,
  "originalText": string,
  "englishStructured": string,
  "localizedReply": string,
  "preservedTerms": string[]
}`;

  const geminiResult = await callGeminiJson(prompt);
  if (geminiResult && geminiResult.englishStructured) {
    return { ...geminiResult, aiMode: 'gemini-live' };
  }

  // Heuristic language script detection fallback
  const raw = String(text || '').trim();
  let detected = 'English';
  if (/[\u0B80-\u0BFF]/.test(raw)) detected = 'Tamil';
  else if (/[\u0900-\u097F]/.test(raw)) detected = 'Hindi';
  else if (/[\u0C00-\u0C7F]/.test(raw)) detected = 'Telugu';
  else if (/[\u0D00-\u0D7F]/.test(raw)) detected = 'Malayalam';
  else if (/[\u0C80-\u0CFF]/.test(raw)) detected = 'Kannada';

  const techTerms = (
    raw.match(/\b(API|UPI|OTP|JWT|SQL|React|Flutter|PDF|GPS|AI|UI|UX|OAuth|RBAC)\b/gi) || []
  ).map((t) => t.toUpperCase());

  return {
    detectedLanguage: detected,
    originalText: raw,
    englishStructured:
      detected === 'English'
        ? raw
        : `[${detected} Input Preserved] ${raw}`,
    localizedReply: raw,
    preservedTerms: [...new Set(techTerms)],
    aiMode: 'heuristic-nlp',
  };
}

async function transcribeAudioBuffer({ buffer, mimetype, filename, language = 'en' }) {
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const form = new FormData();
      const blob = new Blob([buffer], { type: mimetype || 'audio/webm' });
      form.append('file', blob, filename || 'recording.webm');
      form.append('model', 'whisper-1');
      if (language && language !== 'auto') {
        form.append('language', language.slice(0, 2));
      }

      const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openAiKey}` },
        body: form,
      });
      if (res.ok) {
        const json = await res.json();
        if (json.text) {
          return { text: json.text, provider: 'whisper-live', configured: true };
        }
      }
    } catch (err) {
      console.warn('Whisper transcription failed:', err.message);
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const base64Audio = buffer.toString('base64');
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Transcribe this spoken project requirement accurately in ${language}. Return ONLY plain transcribed text.`,
                },
                {
                  inlineData: {
                    mimeType: mimetype || 'audio/webm',
                    data: base64Audio,
                  },
                },
              ],
            },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return { text, provider: 'gemini-audio', configured: true };
        }
      }
    } catch (err) {
      console.warn('Gemini audio transcription failed:', err.message);
    }
  }

  return {
    configured: false,
    text: '',
    error:
      'Server audio transcription requires OPENAI_API_KEY (Whisper) or GEMINI_API_KEY in server/.env. Use browser microphone recognition or manual text entry.',
  };
}

module.exports = {
  analyzeProjectRequest,
  discoverProjectIdeas,
  generateVisualBlueprint,
  normalizeMultilingualInput,
  transcribeAudioBuffer,
};
