import type {
  ActivityItem,
  NotificationItem,
  Project,
  VisualBlueprint,
} from '../types';

export function calculateProjectReadiness(project: Project) {
  const totalReqs = Math.max(project.requirements.length, 1);
  const confirmedCount = project.requirements.filter((r) => r.status === 'confirmed').length;
  const unclearCount = project.requirements.filter((r) => r.status === 'unclear').length;
  const missingCount = project.requirements.filter((r) => r.status === 'missing').length;

  const totalClars = project.clarifications.length;
  const answeredClars = project.clarifications.filter((c) => c.answered).length;
  const pendingClarifications = project.clarifications.filter((c) => !c.answered && !c.skipped).length;

  const unresolvedConflicts = project.conflicts.filter((c) => !c.resolved).length;
  const unresolvedFlags = project.flags.filter((f) => !f.resolved).length;

  const clarityScore = Math.round(((confirmedCount + unclearCount * 0.4) / totalReqs) * 100);
  const completenessScore = Math.round(
    ((confirmedCount + answeredClars * 0.5) / (totalReqs + totalClars * 0.5)) * 100
  );
  const conflictPenalty = unresolvedConflicts * 10 + unresolvedFlags * 3;
  const overallScore = Math.max(
    0,
    Math.min(100, Math.round(clarityScore * 0.55 + completenessScore * 0.45 - conflictPenalty))
  );

  const statusLabel =
    pendingClarifications === 0 && unresolvedConflicts === 0 && missingCount === 0
      ? 'Ready for Blueprint & Handoff'
      : pendingClarifications > 0 || unresolvedConflicts > 0
      ? 'Needs Clarification'
      : 'Review Missing Items';

  return {
    confirmedCount,
    unclearCount,
    missingCount,
    totalReqs: project.requirements.length,
    answeredClars,
    totalClars,
    pendingClarifications,
    unresolvedConflicts,
    unresolvedFlags,
    clarityScore,
    completenessScore,
    overallScore,
    statusLabel,
  };
}

export function buildLocalBlueprint(project: Project): VisualBlueprint {
  const confirmedReqs = project.requirements.filter((r) => r.status === 'confirmed');
  const pendingReqs = project.requirements.filter((r) => r.status !== 'confirmed');
  const acceptedRecs = project.recommendations.filter(
    (r) => r.status === 'accepted' || r.status === 'modified'
  );
  const answeredClars = project.clarifications.filter((c) => c.answered);

  const corpus = [
    project.title,
    project.rawRequest,
    project.mainObjective,
    project.targetAudience,
    project.technicalPreferences || '',
    ...confirmedReqs.map((r) => `${r.title} ${r.statement || ''} ${r.explanation}`),
    ...answeredClars.map((c) => `${c.question} ${c.selectedAnswer || ''}`),
    ...acceptedRecs.map((r) => `${r.title} ${r.description}`),
  ]
    .join(' ')
    .toLowerCase();

  const hasAuth = /login|sign\s*in|sign\s*up|auth|register|account|otp|sso|role/.test(corpus);
  const hasPayment = /pay|payment|upi|stripe|razorpay|card|checkout|billing|subscription|invoice/.test(corpus);
  const hasTracking = /track|live|gps|map|eta|location|delivery|status|real-?time/.test(corpus);
  const hasNotification = /notif|alert|email|sms|push|reminder/.test(corpus);
  const hasAdmin = /admin|moderator|staff|dashboard|manage|analytics|report/.test(corpus);
  const hasSearch = /search|filter|browse|discover|catalog|nearby|list|feed/.test(corpus);
  const hasBooking = /book|schedule|appointment|slot|reserve|calendar/.test(corpus);
  const hasAI = /ai|ml|recommend|predict|smart|automat|analy/.test(corpus);

  const primaryRoleName =
    project.targetAudience.split(/,|and|for/i)[0].trim().slice(0, 32) || 'Primary User';

  const userRoles: VisualBlueprint['userRoles'] = [
    {
      id: 'role-primary',
      name: primaryRoleName,
      description: `Primary user persona: ${project.targetAudience}`,
      permissions: confirmedReqs.slice(0, 4).map((r) => r.title),
      source: 'confirmed',
    },
  ];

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
      description: `Manages offerings and fulfills requests from ${primaryRoleName}.`,
      permissions: ['Manage catalog / schedule', 'Accept & update requests', 'View fulfillment metrics'],
      source: /partner|restaurant|doctor|instructor|seller|vendor/.test(project.rawRequest.toLowerCase())
        ? 'confirmed'
        : 'ai-proposed',
    });
  }

  if (/delivery|driver|rider|courier|dispatch/.test(corpus)) {
    userRoles.push({
      id: 'role-delivery',
      name: 'Delivery Partner',
      description: 'Handles pickup, transit updates, and completion verification.',
      permissions: ['Accept assigned dispatch', 'Update transit status', 'Confirm handoff'],
      source: /delivery|driver|rider/.test(project.rawRequest.toLowerCase()) ? 'confirmed' : 'ai-proposed',
    });
  }

  if (hasAdmin || acceptedRecs.some((r) => /admin|control|role/i.test(r.title))) {
    userRoles.push({
      id: 'role-admin',
      name: 'Platform Administrator',
      description: `Oversees ${project.title} operations, permissions, and system health.`,
      permissions: ['Manage roles & access', 'Review analytics & reports', 'Resolve exceptions'],
      source: acceptedRecs.some((r) => /admin|role/i.test(r.title)) ? 'confirmed' : 'ai-proposed',
    });
  }

  const screens: VisualBlueprint['screens'] = [
    {
      id: 'scr-auth',
      name: hasAuth ? 'Sign In & Onboarding' : 'Access & Onboarding',
      role: primaryRoleName,
      purpose: hasAuth
        ? 'Authenticate users and route them into their role workspace.'
        : 'Initial entry point (final authentication policy pending confirmation).',
      layoutType: 'auth',
      keyElements: [
        `${project.title} header`,
        hasAuth ? 'Verified credentials / OTP' : 'Quick start or sign-in',
        'Role access switch',
      ],
      actions: ['Continue', 'Reset Access'],
      linkedRequirements: confirmedReqs.filter((r) => /auth|login|user/i.test(r.title)).map((r) => r.title),
      source: hasAuth ? 'confirmed' : 'ai-proposed',
    },
    {
      id: 'scr-home',
      name: hasSearch ? 'Discovery & Browse Hub' : `${project.title} Workspace`,
      role: primaryRoleName,
      purpose: `Primary experience supporting: ${project.mainObjective}`,
      layoutType: hasSearch ? 'feed' : 'dashboard',
      keyElements: [
        hasSearch ? 'Search & category filters' : 'Key status & metrics summary',
        ...confirmedReqs.slice(0, 3).map((r) => r.title),
      ],
      actions: ['Explore', 'Start Primary Action'],
      linkedRequirements: confirmedReqs.slice(0, 2).map((r) => r.title),
      source: 'confirmed',
    },
    {
      id: 'scr-workflow',
      name: hasBooking ? 'Scheduling & Booking Flow' : 'Core Action & Detail View',
      role: primaryRoleName,
      purpose: confirmedReqs[0]?.title || `Core ${project.category} interaction screen.`,
      layoutType: hasBooking ? 'workflow' : 'detail',
      keyElements: [
        confirmedReqs[0]?.title || 'Primary workflow module',
        'Configuration & validation controls',
        'Action summary',
      ],
      actions: ['Submit Action', 'Save Draft'],
      linkedRequirements: confirmedReqs.slice(0, 2).map((r) => r.title),
      source: 'confirmed',
    },
  ];

  if (hasPayment) {
    screens.push({
      id: 'scr-checkout',
      name: 'Payment & Confirmation',
      role: primaryRoleName,
      purpose: 'Transparent price breakdown, payment method selection, and instant confirmation.',
      layoutType: 'checkout',
      keyElements: ['Summary breakdown', 'Payment options', 'Verified confirmation receipt'],
      actions: ['Complete Payment', 'View Receipt'],
      linkedRequirements: confirmedReqs.filter((r) => /pay|order|checkout/i.test(r.title)).map((r) => r.title),
      source: 'confirmed',
    });
  }

  if (hasTracking || hasNotification) {
    screens.push({
      id: 'scr-status',
      name: hasTracking ? 'Live Status & Tracking' : 'Activity & Notifications',
      role: primaryRoleName,
      purpose: 'Real-time milestone updates and notification feed.',
      layoutType: 'workflow',
      keyElements: ['Live progress timeline', 'ETA / current state badge', 'Support action'],
      actions: ['Refresh Status', 'Open Messages'],
      linkedRequirements: confirmedReqs.filter((r) => /track|notif|status/i.test(r.title)).map((r) => r.title),
      source: hasTracking ? 'confirmed' : 'ai-proposed',
    });
  }

  if (userRoles.some((r) => r.id === 'role-partner' || r.id === 'role-admin')) {
    screens.push({
      id: 'scr-admin',
      name: userRoles.some((r) => r.id === 'role-partner')
        ? 'Partner & Operations Portal'
        : 'Admin Control Dashboard',
      role: userRoles.find((r) => r.id === 'role-partner' || r.id === 'role-admin')?.name || 'Admin',
      purpose: 'Manage active workflows, users, approvals, and operational analytics.',
      layoutType: 'admin',
      keyElements: ['Operational KPIs', 'Approval / order queue', 'Configuration panel'],
      actions: ['Approve / Update', 'Export Summary'],
      linkedRequirements: acceptedRecs.slice(0, 2).map((r) => r.title),
      source: 'ai-proposed',
    });
  }

  const userJourney: VisualBlueprint['userJourney'] = [];
  let stepNumber = 1;
  userJourney.push({
    id: 'step-1',
    stepNumber: stepNumber++,
    actor: primaryRoleName,
    title: `Open ${project.title}`,
    description: `${primaryRoleName} opens the ${project.category.toLowerCase()} and completes sign-in/onboarding.`,
    screenId: 'scr-auth',
    conditionLabel: hasAuth ? 'Authenticated' : 'Entry',
    source: 'confirmed',
  });
  userJourney.push({
    id: 'step-2',
    stepNumber: stepNumber++,
    actor: primaryRoleName,
    title: hasSearch ? 'Browse & Filter Options' : 'Explore Workspace',
    description: confirmedReqs[1]?.title || `Navigate core modules aligned with ${project.mainObjective}.`,
    screenId: 'scr-home',
    conditionLabel: 'Active',
    source: 'confirmed',
  });
  userJourney.push({
    id: 'step-3',
    stepNumber: stepNumber++,
    actor: primaryRoleName,
    title: confirmedReqs[0]?.title || 'Execute Primary Workflow',
    description: confirmedReqs[0]?.explanation || 'Completes the primary user task.',
    screenId: 'scr-workflow',
    conditionLabel: 'Submitted',
    source: 'confirmed',
  });
  if (hasPayment) {
    userJourney.push({
      id: `step-${stepNumber}`,
      stepNumber: stepNumber++,
      actor: primaryRoleName,
      title: 'Authorize Payment & Confirm',
      description: 'Completes transaction and triggers confirmation state.',
      screenId: 'scr-checkout',
      conditionLabel: 'Paid',
      source: 'confirmed',
    });
  }
  if (userRoles.some((r) => r.id === 'role-partner')) {
    const partnerName = userRoles.find((r) => r.id === 'role-partner')?.name || 'Partner';
    userJourney.push({
      id: `step-${stepNumber}`,
      stepNumber: stepNumber++,
      actor: partnerName,
      title: 'Accept & Fulfill Request',
      description: `${partnerName} processes the incoming request inside the operational portal.`,
      screenId: 'scr-admin',
      conditionLabel: 'In Progress',
      source: 'ai-proposed',
    });
  }
  if (hasTracking || hasNotification) {
    userJourney.push({
      id: `step-${stepNumber}`,
      stepNumber: stepNumber++,
      actor: primaryRoleName,
      title: hasTracking ? 'Track Live Progress to Completion' : 'Receive Completion Notification',
      description: 'Stakeholders see real-time updates through final completion.',
      screenId: 'scr-status',
      conditionLabel: 'Completed',
      source: hasTracking ? 'confirmed' : 'ai-proposed',
    });
  }

  const hasClientStack = Boolean(project.technicalPreferences && project.technicalPreferences.trim());
  const archNodes: VisualBlueprint['architecture']['nodes'] = [
    {
      id: 'arch-client',
      layer: 'client',
      title: project.category === 'Mobile Application' ? 'Client Mobile App' : 'Client Web Interface',
      subtitle: `${primaryRoleName} UI`,
      detail: `Renders ${screens.length} responsive views for ${project.targetAudience}.`,
      techStack: hasClientStack
        ? project.technicalPreferences
        : project.category === 'Mobile Application'
        ? 'Proposed: React Native / Flutter'
        : 'Proposed: React + TypeScript',
      source: hasClientStack ? 'confirmed' : 'ai-proposed',
    },
    {
      id: 'arch-auth',
      layer: 'auth',
      title: 'Authentication & Role Guard',
      subtitle: `${userRoles.length} Role Profiles`,
      detail: 'Enforces sign-in sessions and role-based permissions.',
      techStack: hasAuth ? 'Confirmed Auth Rules' : 'Proposed: JWT / OAuth2',
      source: hasAuth ? 'confirmed' : 'ai-proposed',
    },
    {
      id: 'arch-api',
      layer: 'api',
      title: 'Core Application API',
      subtitle: 'Workflow & Validation Layer',
      detail: `Orchestrates ${confirmedReqs.length} confirmed requirements and domain rules.`,
      techStack: 'Proposed: Node.js / Express API',
      source: 'ai-proposed',
    },
    {
      id: 'arch-db',
      layer: 'data',
      title: 'Primary Database',
      subtitle: 'Persistent Domain Storage',
      detail: `Persists users, ${project.title} records, and audit trails.`,
      techStack: 'Proposed: PostgreSQL',
      source: 'ai-proposed',
    },
  ];

  const archConnections: VisualBlueprint['architecture']['connections'] = [
    { from: 'arch-client', to: 'arch-auth', label: 'Authenticate' },
    { from: 'arch-client', to: 'arch-api', label: 'HTTPS API' },
    { from: 'arch-auth', to: 'arch-api', label: 'Verify Claims' },
    { from: 'arch-api', to: 'arch-db', label: 'Persist Data' },
  ];

  if (hasPayment || hasTracking || hasNotification) {
    const ext = [
      hasPayment ? 'Payment Gateway' : null,
      hasTracking ? 'Maps / Live Telemetry' : null,
      hasNotification ? 'Push / Email Alerts' : null,
    ]
      .filter(Boolean)
      .join(' • ');
    archNodes.push({
      id: 'arch-ext',
      layer: 'integrations',
      title: 'Third-Party Integrations',
      subtitle: ext,
      detail: 'External service providers integrated via webhooks and SDKs.',
      techStack: ext,
      source: hasPayment ? 'confirmed' : 'ai-proposed',
    });
    archConnections.push({ from: 'arch-api', to: 'arch-ext', label: 'Webhooks / SDK' });
  }

  if (hasAI) {
    archNodes.push({
      id: 'arch-ai',
      layer: 'ai',
      title: 'AI Intelligence Layer',
      subtitle: 'Smart Automation',
      detail: 'Handles recommendations, parsing, or predictive insights.',
      techStack: 'Proposed: Gemini API',
      source: 'ai-proposed',
    });
    archConnections.push({ from: 'arch-api', to: 'arch-ai', label: 'Inference' });
  }

  const featureNodes: VisualBlueprint['featureMap']['nodes'] = [
    ...confirmedReqs.slice(0, 4).map((r, i) => ({
      id: `f-conf-${i}`,
      title: r.title,
      category: r.category || 'Confirmed',
      description: r.explanation,
      status: 'confirmed' as const,
    })),
    ...acceptedRecs.slice(0, 3).map((r, i) => ({
      id: `f-rec-${i}`,
      title: r.title,
      category: 'Accepted Recommendation',
      description: r.description,
      status: 'recommended' as const,
    })),
    ...pendingReqs.slice(0, 2).map((r, i) => ({
      id: `f-pend-${i}`,
      title: r.title,
      category: 'Pending Confirmation',
      description: r.explanation,
      status: 'pending' as const,
    })),
  ];

  const featureEdges: VisualBlueprint['featureMap']['edges'] = [];
  for (let i = 0; i < featureNodes.length - 1; i++) {
    featureEdges.push({
      from: featureNodes[i].id,
      to: featureNodes[i + 1].id,
      interaction: i === 0 ? 'Triggers' : 'Connects to',
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    aiMode: 'heuristic-nlp',
    scopeSnapshotCount: confirmedReqs.length + acceptedRecs.length,
    overview: {
      projectName: project.title,
      objective: project.mainObjective,
      targetAudience: project.targetAudience,
      mainPurpose: project.rawRequest,
      scopeSummary: `${project.category} with ${confirmedReqs.length} confirmed requirements, ${acceptedRecs.length} accepted features, and ${pendingReqs.length} pending items.`,
    },
    userRoles,
    userJourney,
    screens,
    architecture: {
      nodes: archNodes,
      connections: archConnections,
      techAssumptionsNote: hasClientStack
        ? `Client specified technical preferences (${project.technicalPreferences}). Unspecified layers are marked as AI-Proposed.`
        : 'No specific stack was mandated by the client. Technology choices shown are AI-proposed recommendations.',
    },
    featureMap: {
      nodes: featureNodes,
      edges: featureEdges,
    },
    finalProduct: {
      summary: `${project.title} delivers a ${project.category.toLowerCase()} for ${project.targetAudience}, built to ${project.mainObjective.toLowerCase()}.`,
      endToEndOutcome: `Across ${userJourney.length} connected steps and ${screens.length} core screens, ${userRoles.length} user role(s) operate on a unified, validated specification.`,
      keyCapabilities: [
        ...confirmedReqs.map((r) => r.title),
        ...acceptedRecs.map((r) => `${r.title} (Accepted)`),
      ].slice(0, 6),
      assumptions: [
        ...(pendingReqs.length > 0
          ? [`${pendingReqs.length} pending requirement(s) should be clarified before development freeze.`]
          : ['All initial requirements have been confirmed.']),
        ...(!hasClientStack
          ? ['System architecture stack suggestions are AI-proposed until developer sign-off.']
          : []),
      ],
    },
  };
}

export const INITIAL_DEMO_PROJECT: Project = {
  id: 'proj-food-delivery',
  projectCode: 'S2S-DEMO1',
  title: 'FreshBites Food Delivery App',
  category: 'Mobile Application',
  rawRequest:
    'I want to create a food delivery mobile app where customers can order food from nearby restaurants. The application should be fast and easy to use.',
  targetAudience: 'Urban customers ordering meals from local restaurants',
  mainObjective: 'Enable quick food discovery, ordering, and reliable delivery',
  preferredLanguage: 'English',
  technicalPreferences: 'React Native / Flutter, UPI & Card Payments',
  createdAt: '2026-12-08 10:15 AM',
  requirements: [
    {
      id: 'req-1',
      title: 'Customers can order food',
      statement: 'customers can order food from nearby restaurants',
      status: 'confirmed',
      explanation: 'Core ordering capability is explicitly stated and clear.',
      category: 'Ordering',
    },
    {
      id: 'req-2',
      title: 'The application displays nearby restaurants',
      statement: 'order food from nearby restaurants',
      status: 'confirmed',
      explanation: 'Restaurant discovery based on proximity is clearly requested.',
      category: 'Discovery',
    },
    {
      id: 'req-3',
      title: 'What does nearby mean?',
      statement: 'nearby restaurants',
      status: 'unclear',
      explanation:
        'Radius distance (e.g., 3 km, 5 km, or city-wide) is not defined, which impacts geolocation and delivery pricing.',
      category: 'Discovery',
    },
    {
      id: 'req-4',
      title: 'What is the expected delivery time?',
      statement: 'food delivery mobile app',
      status: 'unclear',
      explanation:
        'Target delivery SLA (e.g., 30 mins express vs standard) is not specified.',
      category: 'Delivery',
    },
    {
      id: 'req-5',
      title: 'What does fast performance mean?',
      statement: 'The application should be fast and easy to use',
      status: 'unclear',
      explanation:
        'Performance benchmarks (e.g., page load < 2s, checkout < 3 taps) are not quantified.',
      category: 'Performance',
    },
    {
      id: 'req-6',
      title: 'Payment methods',
      statement: undefined,
      status: 'missing',
      explanation: 'No payment gateway or payment options (UPI, Cards, COD) were mentioned.',
      category: 'Payments',
    },
    {
      id: 'req-7',
      title: 'User registration',
      statement: undefined,
      status: 'missing',
      explanation: 'Authentication flow (OTP, email, guest checkout) is missing.',
      category: 'Auth',
    },
    {
      id: 'req-8',
      title: 'Order tracking',
      statement: undefined,
      status: 'missing',
      explanation: 'Post-order status updates or live tracking were not specified.',
      category: 'Tracking',
    },
    {
      id: 'req-9',
      title: 'Restaurant management',
      statement: undefined,
      status: 'missing',
      explanation: 'How restaurants update menus, prices, and accept orders is missing.',
      category: 'Partner Portal',
    },
  ],
  flags: [
    {
      id: 'flag-1',
      type: 'green',
      label: 'GREEN FLAG – CLEAR',
      sentence: 'Customers can pay using UPI.',
      reason: 'Specific, actionable payment requirement with zero ambiguity.',
      question: 'No clarification needed — ready for implementation.',
      resolved: true,
      resolutionNote: 'Confirmed as primary payment method.',
    },
    {
      id: 'flag-2',
      type: 'red',
      label: 'RED FLAG – UNCLEAR',
      sentence: 'The application should be very fast.',
      reason: 'Performance expectation is subjective and not defined with measurable metrics.',
      question: 'What target load time or checkout speed do you expect (e.g., under 2 seconds)?',
      resolved: false,
    },
    {
      id: 'flag-3',
      type: 'missing',
      label: 'MISSING DETAIL',
      sentence: 'No payment method has been specified.',
      reason: 'Checkout cannot be built without knowing supported payment modes (UPI, Card, COD).',
      question: 'Which payment methods should customers be able to use at checkout?',
      resolved: false,
    },
  ],
  clarifications: [
    {
      id: 'clar-1',
      requirementId: 'req-6',
      question: 'Which payment methods should customers be able to use?',
      options: ['UPI', 'Credit/Debit Card', 'Cash on Delivery', 'All of the above', 'Other'],
      answered: false,
    },
    {
      id: 'clar-2',
      requirementId: 'req-3',
      question: 'What delivery radius should define "nearby restaurants"?',
      options: ['Within 3 km', 'Within 5 km', 'Within 10 km', 'Configurable per city'],
      answered: false,
    },
    {
      id: 'clar-3',
      requirementId: 'req-5',
      question: 'What does "fast performance" mean for your users?',
      options: [
        'Screens load under 2 seconds',
        '3-tap quick checkout',
        'Both fast load & quick checkout',
      ],
      answered: false,
    },
  ],
  recommendations: [
    {
      id: 'rec-1',
      title: 'Customer registration',
      description: 'Phone OTP and email sign-in with saved delivery addresses.',
      whyUseful: 'Enables personalized order history, saved addresses, and faster repeat checkouts.',
      priority: 'Essential',
      status: 'pending',
    },
    {
      id: 'rec-2',
      title: 'Restaurant owner dashboard',
      description: 'Web/tablet portal for restaurants to accept, reject, and prepare incoming orders.',
      whyUseful: 'Without a partner dashboard, restaurants cannot fulfill customer orders.',
      priority: 'Essential',
      status: 'pending',
    },
    {
      id: 'rec-3',
      title: 'Menu management',
      description: 'Self-service editor for dishes, prices, availability, and dietary tags.',
      whyUseful: 'Keeps restaurant menus accurate and reduces failed orders.',
      priority: 'Essential',
      status: 'pending',
    },
    {
      id: 'rec-4',
      title: 'Delivery partner management',
      description: 'Driver app & dispatch assignment for pickup and drop-off.',
      whyUseful: 'Automates rider assignment and delivery status updates.',
      priority: 'Essential',
      status: 'pending',
    },
    {
      id: 'rec-5',
      title: 'Live order tracking',
      description: 'Real-time map and status timeline from kitchen to doorstep.',
      whyUseful: 'Reduces customer support calls and increases trust.',
      priority: 'Optional',
      status: 'pending',
    },
    {
      id: 'rec-6',
      title: 'Ratings and reviews',
      description: 'Post-delivery star ratings and feedback for food and delivery.',
      whyUseful: 'Helps customers choose quality restaurants and improves retention.',
      priority: 'Optional',
      status: 'pending',
    },
    {
      id: 'rec-7',
      title: 'Payment integration',
      description: 'Secure gateway supporting UPI, cards, wallets, and Cash on Delivery.',
      whyUseful: 'Essential for completing transactions smoothly.',
      priority: 'Essential',
      status: 'pending',
    },
  ],
  conflicts: [
    {
      id: 'conf-1',
      reqAId: 'req-a',
      reqAText: 'Requirement A: Customers can place orders without registration.',
      reqBId: 'req-b',
      reqBText: 'Requirement B: Customers must log in before placing orders.',
      explanation:
        'Guest checkout conflicts with mandatory login. Developers need a single source of truth for checkout authentication.',
      aiQuestion: 'Should customers be allowed to order as guests, or is login mandatory before checkout?',
      resolved: false,
    },
  ],
  dependencies: [
    {
      id: 'dep-1',
      title: 'Order Tracking Dependency Chain',
      dependsOn: ['Order Creation', 'Order Status Updates'],
      description: 'Order tracking depends on order creation and real-time order status updates.',
      scopeImpact:
        'Adding live delivery tracking requires GPS rider telemetry, WebSocket/push updates, and a map SDK integration (+2 weeks scope).',
    },
  ],
  milestones: [
    {
      id: 'ms-1',
      name: 'Milestone 1: Customer Onboarding & Restaurant Feed',
      description: 'Phone OTP authentication, user profile, and nearby restaurant discovery UI.',
      targetDate: '2026-12-16',
      status: 'Submitted for Review',
    },
    {
      id: 'ms-2',
      name: 'Milestone 2: Checkout, UPI Payments & Live Tracking',
      description: 'Cart flow, UPI/Card payment gateway, and live order status timeline.',
      targetDate: '2026-12-26',
      status: 'In Progress',
    },
  ],
  tasks: [
    {
      id: 'task-1',
      milestoneId: 'ms-1',
      name: 'User Registration',
      description: 'Implement phone OTP login, profile setup, and saved addresses.',
      assignedMember: 'Karthik Rajan',
      status: 'Completed',
      priority: 'High',
      startDate: '2026-12-08',
      dueDate: '2026-12-12',
      progressNote: 'OTP verification and JWT session handling completed.',
    },
    {
      id: 'task-2',
      milestoneId: 'ms-1',
      name: 'Restaurant Listing',
      description: 'Build nearby restaurant feed with search and cuisine filters.',
      assignedMember: 'Karthik Rajan',
      status: 'Completed',
      priority: 'High',
      startDate: '2026-12-10',
      dueDate: '2026-12-15',
      progressNote: 'Geolocation query and restaurant cards tested.',
    },
    {
      id: 'task-3',
      milestoneId: 'ms-2',
      name: 'Payment Integration',
      description: 'Integrate UPI, Credit/Debit Cards, and Cash on Delivery.',
      assignedMember: 'Karthik Rajan',
      status: 'In Progress',
      priority: 'High',
      startDate: '2026-12-16',
      dueDate: '2026-12-20',
      progressNote: 'UPI intent flow integrated; awaiting final COD confirmation.',
    },
    {
      id: 'task-4',
      milestoneId: 'ms-2',
      name: 'Order Tracking',
      description: 'Real-time order status timeline and delivery updates.',
      assignedMember: 'Karthik Rajan',
      status: 'To Do',
      priority: 'Medium',
      startDate: '2026-12-20',
      dueDate: '2026-12-26',
      progressNote: 'Waiting on order status state machine.',
    },
    {
      id: 'task-5',
      milestoneId: 'ms-2',
      name: 'Restaurant Dashboard',
      description: 'Partner portal for order acceptance and menu updates.',
      assignedMember: 'Karthik Rajan',
      status: 'To Do',
      priority: 'Medium',
      startDate: '2026-12-22',
      dueDate: '2026-12-30',
      progressNote: 'Scheduled after core customer checkout.',
    },
  ],
  deliverables: [],
  approvals: [],
  messages: [
    {
      id: 'msg-1',
      requirementId: 'req-8',
      requirementTitle: 'Order Tracking & Delivery Partner Rules',
      subject: 'Delivery partner order cancellation policy',
      status: 'pending',
      messages: [
        {
          id: 'm-101',
          sender: 'developer',
          senderName: 'Karthik Rajan',
          text: 'Should delivery partners be allowed to cancel assigned orders?',
          timestamp: '2026-12-09 09:45 AM',
        },
      ],
    },
  ],
  brief: {
    overview:
      'FreshBites is a mobile food delivery application enabling urban customers to discover nearby restaurants, browse menus, place orders, and receive timely deliveries.',
    objectives:
      'Deliver an intuitive ordering experience with fast checkout, transparent delivery timelines, and reliable restaurant fulfillment.',
    targetAudience: 'Urban customers ordering meals from local restaurants',
    scope:
      'Customer mobile app (iOS/Android), restaurant discovery, cart & checkout, payment integration, and order status tracking.',
    nonFunctional:
      'Sub-2-second screen load times, 99.5% API availability, encrypted payment processing, and WCAG AA accessible UI.',
    deliverables:
      '1. Customer Mobile App\n2. REST/GraphQL Backend API\n3. Payment Gateway Integration\n4. QA & Deployment Package',
    acceptanceCriteria:
      'Customers can discover restaurants, add items to cart, complete payment, and view order confirmation without errors.',
    assumptions:
      'Restaurants will manage their own menu pricing. Delivery radius and payment methods are subject to final client confirmation.',
    approvalStatus: 'Pending Client Approval',
    sharedWithDeveloper: true,
  },
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Developer raised a new question',
    description: 'Karthik Rajan asked: "Should delivery partners be allowed to cancel assigned orders?"',
    timestamp: '2026-12-09 09:45 AM',
    read: false,
    type: 'question',
  },
  {
    id: 'notif-2',
    title: 'AI Requirement Analysis Ready',
    description: '9 requirements extracted for FreshBites Food Delivery App (3 unclear, 4 missing).',
    timestamp: '2026-12-08 10:20 AM',
    read: false,
    type: 'clarification',
  },
  {
    id: 'notif-3',
    title: 'Developer completed a task',
    description: 'Restaurant Listing marked as Completed by Karthik Rajan.',
    timestamp: '2026-12-08 04:15 PM',
    read: true,
    type: 'task',
  },
  {
    id: 'notif-4',
    title: 'Project brief updated',
    description: 'FreshBites Project Brief v1.0 generated and shared with developer.',
    timestamp: '2026-12-08 11:00 AM',
    read: true,
    type: 'brief',
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    actor: 'Karthik Rajan',
    role: 'developer',
    action: 'Asked a requirement question on Order Tracking & Delivery Partner Rules',
    timestamp: '2026-12-09 09:45 AM',
  },
  {
    id: 'act-2',
    actor: 'Karthik Rajan',
    role: 'developer',
    action: 'Updated task "Payment Integration" to In Progress',
    timestamp: '2026-12-09 09:10 AM',
  },
  {
    id: 'act-3',
    actor: 'Ananya Sharma',
    role: 'client',
    action: 'Shared Project Brief with Developer',
    timestamp: '2026-12-08 11:00 AM',
  },
  {
    id: 'act-4',
    actor: 'SEED2SPEC AI (Demo)',
    role: 'AI',
    action: 'Extracted 9 requirements and detected 1 potential conflict',
    timestamp: '2026-12-08 10:16 AM',
  },
];

export interface MultilingualSample {
  language: 'English' | 'Tamil' | 'Hindi' | 'Telugu' | 'Malayalam' | 'Kannada';
  original: string;
  translated: string;
}

export const MULTILINGUAL_SAMPLES: MultilingualSample[] = [
  {
    language: 'Tamil',
    original: 'Customer order enga irukku nu live-ah paaka mudiyanum.',
    translated: 'Customers should be able to track their orders in real time.',
  },
  {
    language: 'Hindi',
    original: 'Customer ko UPI aur card dono se payment karne ki suvidha chahiye.',
    translated: 'Customers should be able to pay using both UPI and Credit/Debit cards.',
  },
  {
    language: 'Telugu',
    original: 'Daggara unna restaurants list fast ga load avvali.',
    translated: 'The list of nearby restaurants should load quickly for users.',
  },
  {
    language: 'Malayalam',
    original: 'Order cheytha food ethra nerathil ethum ennu kanikkanam.',
    translated: 'The app should display the estimated delivery time for placed orders.',
  },
  {
    language: 'Kannada',
    original: 'ಗ್ರಾಹಕರು ತಾವು ಆರ್ಡರ್ ಮಾಡಿದ ಆಹಾರದ ಲೈವ್ ಸ್ಟೇಟಸ್ ನೋಡಲು ಸಾಧ್ಯವಾಗಬೇಕು.',
    translated: 'Customers should be able to view live status updates of their placed orders.',
  },
  {
    language: 'English',
    original: 'Customers should be able to reorder their favorite meals in one tap.',
    translated: 'Customers should be able to reorder their favorite meals in one tap.',
  },
];

export function createProjectFromRequest(input: {
  title: string;
  category: string;
  description: string;
  targetAudience: string;
  mainObjective: string;
  preferredLanguage: string;
  technicalPreferences?: string;
}): Project {
  const id = `proj-${Date.now()}`;
  const lower = `${input.title} ${input.description} ${input.mainObjective}`.toLowerCase();
  const hasAuth = /login|sign\s*in|auth|register|account|otp/.test(lower);

  const project: Project = {
    id,
    projectCode: `S2S-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    title: input.title,
    category: input.category,
    rawRequest: input.description,
    targetAudience: input.targetAudience,
    mainObjective: input.mainObjective,
    preferredLanguage: input.preferredLanguage,
    technicalPreferences: input.technicalPreferences,
    createdAt: new Date().toLocaleString(),
    requirements: [
      {
        id: `${id}-req-1`,
        title: `Core ${input.category} workflow`,
        statement: input.description.slice(0, 110),
        status: 'confirmed',
        explanation: 'Primary product goal is clearly stated in the client request.',
        category: 'Core Functional',
      },
      {
        id: `${id}-req-2`,
        title: `Target audience: ${input.targetAudience}`,
        statement: input.targetAudience,
        status: 'confirmed',
        explanation: 'Primary user group is explicitly defined.',
        category: 'Target Users',
      },
      {
        id: `${id}-req-3`,
        title: 'Performance & scale expectations',
        statement: input.mainObjective,
        status: 'unclear',
        explanation: 'Expected concurrent users and response time SLA are not quantified.',
        category: 'Non-Functional',
      },
      ...(hasAuth
        ? []
        : [
            {
              id: `${id}-req-4`,
              title: 'Authentication & user roles',
              status: 'missing' as const,
              explanation: 'Sign-up, login, and role permissions were not specified.',
              category: 'Security & Auth',
            },
          ]),
    ],
    flags: [
      {
        id: `${id}-flag-1`,
        type: 'green',
        label: 'GREEN FLAG – CLEAR',
        sentence: input.mainObjective,
        reason: 'Clear business objective provided.',
        question: 'No clarification needed.',
        resolved: true,
      },
      {
        id: `${id}-flag-2`,
        type: 'missing',
        label: 'MISSING DETAIL',
        sentence: 'User authentication and data privacy rules are not specified.',
        reason: 'Developers need to know how users sign in and what roles exist.',
        question: 'Which login methods should be supported?',
        resolved: false,
      },
    ],
    clarifications: [
      {
        id: `${id}-clar-1`,
        requirementId: `${id}-req-4`,
        question: `Which authentication method should ${input.targetAudience} use?`,
        options: ['Email & Password', 'Phone OTP', 'Google / Social Login', 'Guest Access'],
        answered: false,
      },
      {
        id: `${id}-clar-2`,
        requirementId: `${id}-req-3`,
        question: 'What performance benchmark should developers prioritize?',
        options: ['Sub-2s page load', 'High concurrent users', 'Offline support', 'Standard web SLA'],
        answered: false,
      },
    ],
    recommendations: [
      {
        id: `${id}-rec-1`,
        title: 'Role-Based Access Control',
        description: 'Separate permissions for end users and administrators.',
        whyUseful: 'Protects sensitive data and streamlines management.',
        priority: 'Essential',
        status: 'pending',
      },
      {
        id: `${id}-rec-2`,
        title: 'Analytics Dashboard',
        description: 'Track key usage metrics and conversion rates.',
        whyUseful: 'Helps measure product success after launch.',
        priority: 'Optional',
        status: 'pending',
      },
    ],
    conflicts: [],
    dependencies: [
      {
        id: `${id}-dep-1`,
        title: `${input.title} Core Architecture Dependency`,
        dependsOn: ['Role Permissions', 'Core Workflow API'],
        description: 'Frontend screens depend on finalized data schemas and role access policies.',
        scopeImpact: 'Finalizing roles during clarification avoids rework across UI and backend.',
      },
    ],
    milestones: [
      {
        id: `${id}-ms-1`,
        name: 'Milestone 1: Core Architecture & Initial Screens',
        description: 'Initialize repository, authentication, and primary user flows.',
        targetDate: '2026-12-25',
        status: 'In Progress',
      },
    ],
    tasks: [
      {
        id: `${id}-task-1`,
        milestoneId: `${id}-ms-1`,
        name: 'Project Setup & Architecture',
        description: 'Initialize repository, UI kit, and core data models.',
        assignedMember: 'Lead Developer',
        status: 'In Progress',
        priority: 'High',
        startDate: '2026-12-13',
        dueDate: '2026-12-25',
        progressNote: 'Initial scaffolding started.',
      },
    ],
    deliverables: [],
    approvals: [],
    messages: [],
    brief: {
      overview: input.description,
      objectives: input.mainObjective,
      targetAudience: input.targetAudience,
      scope: `${input.category} covering core user workflows.`,
      nonFunctional: 'Responsive design, fast load times, and secure data handling.',
      deliverables: '1. Visual Project Blueprint\n2. Production Build\n3. Specification & QA Documentation',
      acceptanceCriteria: 'All confirmed requirements pass QA.',
      assumptions: 'Pending items will be finalized during clarification.',
      approvalStatus: 'Draft',
      sharedWithDeveloper: false,
    },
  };

  return project;
}
