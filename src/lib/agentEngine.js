// Deterministic + Hybrid Agentic Triage Engine for Campus Innovation
// Implements the 5-step Explainable Pipeline with zero external runtime failures.

export const CATEGORIES = [
  'Safety',
  'Exam & Academics',
  'Mess',
  'Labs & Infra',
  'Wi-Fi & IT',
  'Hostel',
];

export const PRIORITIES = ['P1', 'P2', 'P3', 'P4'];

export const STATUSES = ['Open', 'In Progress', 'Escalated', 'Resolved', 'Verified', 'Cancelled'];

export const AUTHORITY_ROLES = [
  { id: 'student', label: 'Student View (Ishita Sharma)' },
  { id: 'all_authorities', label: 'Authority Inbox: All Roles' },
  { id: 'Hostel Warden', label: 'Hostel Warden' },
  { id: 'Chief Proctor', label: 'Chief Proctor' },
  { id: 'Dean Student Welfare', label: 'Dean Student Welfare' },
  { id: 'Mess Committee Lead', label: 'Mess Committee Lead' },
  { id: 'Lab Superintendent', label: 'Lab Superintendent' },
  { id: 'Network Operations Lead', label: 'Network Operations Lead' },
  { id: 'Controller of Examinations', label: 'Controller of Examinations' },
];

export const DEFAULT_RULES = [
  {
    id: 'RULE-001',
    name: 'Life Safety, Hazard, Wildlife & Medical',
    enabled: true,
    category: 'Safety',
    keywords: [
      'monster',
      'beast',
      'creature',
      'predator',
      'wild animal',
      'animal',
      'janwar',
      'jaanwar',
      'tiger',
      'lion',
      'leopard',
      'panther',
      'bear',
      'wolf',
      'monkey',
      'bandar',
      'lizard',
      'crocodile',
      'magarmach',
      'rat',
      'snake',
      'saamp',
      'saap',
      'cobra',
      'viper',
      'reptile',
      'venom',
      'scorpion',
      'bichhu',
      'spider',
      'wasp',
      'bee',
      'hive',
      'madhumakkhi',
      'dog bite',
      'stray dog',
      'biting',
      'kutta',
      'monkey attack',
      'animal attack',
      'wildlife',
      'intrusion',
      'intruder',
      'stranger',
      'thief',
      'chor',
      'burglar',
      'robber',
      'stalker',
      'ghost',
      'bhoot',
      'spirit',
      'creepy',
      'scary',
      'terrified',
      'panic',
      'trapped',
      'locked inside',
      'attack',
      'threat',
      'unsafe',
      'danger',
      'dangerous',
      'emergency',
      'urgent',
      'help',
      'bachao',
      'khatra',
      'dar',
      'bomb',
      'blast',
      'shooting',
      'gunshot',
      'corpse',
      'body',
      'fire',
      'aag',
      'smoke',
      'spark',
      'sparking',
      'short circuit',
      'live wire',
      'exposed wire',
      'shock',
      'electrocution',
      'gas leak',
      'lpg',
      'cylinder',
      'chemical',
      'acid',
      'poison',
      'toxic',
      'ceiling collapse',
      'glass broken',
      'broken railing',
      'bleeding',
      'blood',
      'injury',
      'injured',
      'fainted',
      'unconscious',
      'medical',
      'ambulance',
      'assault',
      'fight',
      'ragging',
      'harassment',
      'weapon',
      'knife',
      'flood',
      'drowning',
      'accident',
      'hazard',
      'burning',
    ],
    conditionLabel: 'IF safety, threat/creature, wildlife/snake, fire, electrical, or medical hazard signals detected',
    priority: 'P1',
    slaHours: 2,
    department: 'Campus Safety & Electrical Ops',
    assignedRole: 'Chief Proctor',
    escalationChain: ['Chief Proctor', 'Dean Student Welfare', 'Campus Director'],
  },
  {
    id: 'RULE-002',
    name: 'Exam Clash & Hall Ticket Criticality',
    enabled: true,
    category: 'Exam & Academics',
    keywords: [
      'exam',
      'timetable',
      'hall ticket',
      'admit card',
      'clash',
      'marksheet',
      'grade',
      'invigilator',
      'seating',
      'evaluation',
      'backlog',
      'question paper',
      'submission',
    ],
    conditionLabel: 'IF exam timetable clash, admit card, or grading blocker detected',
    priority: 'P1',
    slaHours: 6,
    department: 'Examination Cell',
    assignedRole: 'Controller of Examinations',
    escalationChain: ['Controller of Examinations', 'Dean Academics', 'Registrar'],
  },
  {
    id: 'RULE-003',
    name: 'Mess Hygiene & Potable Water Safety',
    enabled: true,
    category: 'Mess',
    keywords: [
      'mess',
      'food',
      'water',
      'contaminated',
      'insect',
      'stale',
      'hygiene',
      'poisoning',
      'stomach',
      'drinking water',
      'water cooler',
      'canteen',
      'spoilt',
      'roti',
      'dal',
      'dining',
    ],
    conditionLabel: 'IF mess sanitation, spoiled food, or drinking water issue detected',
    priority: 'P2',
    slaHours: 12,
    department: 'Mess & Catering Governance',
    assignedRole: 'Mess Committee Lead',
    escalationChain: ['Mess Committee Lead', 'Chief Warden', 'Dean Student Welfare'],
  },
  {
    id: 'RULE-004',
    name: 'Academic Labs & Classroom Infrastructure',
    enabled: true,
    category: 'Labs & Infra',
    keywords: [
      'lab',
      'projector',
      'oscilloscope',
      'workstation',
      'server',
      'ac',
      'air conditioner',
      'equipment',
      'printer',
      'bench',
      'calibration',
      'microscope',
      'seminar hall',
      'auditorium',
      'hardware',
    ],
    conditionLabel: 'IF lab equipment fault, AC, or instructional hardware failure',
    priority: 'P2',
    slaHours: 16,
    department: 'Academic Infrastructure',
    assignedRole: 'Lab Superintendent',
    escalationChain: ['Lab Superintendent', 'HOD Facilities', 'Dean Infrastructure'],
  },
  {
    id: 'RULE-005',
    name: 'Campus Wi-Fi, LAN & LMS Outages',
    enabled: true,
    category: 'Wi-Fi & IT',
    keywords: [
      'wifi',
      'wi-fi',
      'internet',
      'lan',
      'router',
      'ethernet',
      'portal',
      'lms',
      'dns',
      'network',
      'packet loss',
      'outage',
      'slow',
      'disconnecting',
      'bandwidth',
      'access point',
    ],
    conditionLabel: 'IF Wi-Fi outage, router failure, or campus IT portal issue',
    priority: 'P3',
    slaHours: 24,
    department: 'Campus Network & IT',
    assignedRole: 'Network Operations Lead',
    escalationChain: ['Network Operations Lead', 'Chief Information Officer', 'Dean Administration'],
  },
  {
    id: 'RULE-006',
    name: 'Hostel Facility & Plumbing Maintenance',
    enabled: true,
    category: 'Hostel',
    keywords: [
      'plumbing',
      'pipe',
      'tap',
      'leak',
      'leaking',
      'flush',
      'drain',
      'washroom',
      'toilet',
      'bathroom',
      'sewage',
      'door',
      'lock',
      'hinge',
      'window',
      'fan',
      'regulator',
      'light',
      'bulb',
      'tube',
      'switch',
      'mattress',
      'chair',
      'table',
      'desk',
      'bed',
      'seepage',
      'cleaning',
      'geyser',
      'cooler',
    ],
    conditionLabel: 'IF hostel room repair, plumbing, electrical fixture, or maintenance keyword matched',
    priority: 'P3',
    slaHours: 24,
    department: 'Hostel Maintenance Wing',
    assignedRole: 'Hostel Warden',
    escalationChain: ['Hostel Warden', 'Chief Warden', 'Estate Officer'],
  },
  {
    id: 'RULE-007',
    name: 'Routine Requests & Civic Suggestions',
    enabled: true,
    category: 'Hostel',
    keywords: [],
    conditionLabel: 'ELSE default routine triage when no urgent operational rule fires',
    priority: 'P4',
    slaHours: 48,
    department: 'Student Affairs Desk',
    assignedRole: 'Campus Operations Coordinator',
    escalationChain: ['Campus Operations Coordinator', 'Dean Student Welfare'],
  },
];

const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'and',
  'or',
  'but',
  'in',
  'on',
  'at',
  'to',
  'for',
  'of',
  'with',
  'by',
  'from',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'have',
  'has',
  'had',
  'do',
  'does',
  'did',
  'this',
  'that',
  'these',
  'those',
  'it',
  'its',
  'my',
  'our',
  'we',
  'they',
  'there',
  'here',
  'very',
  'please',
  'help',
  'issue',
  'problem',
  'since',
  'near',
  'floor',
  'block',
]);

const URGENCY_SIGNALS = [
  'urgent',
  'immediately',
  'asap',
  'critical',
  'dangerous',
  'hazard',
  'sparking',
  'fire',
  'smoke',
  'shock',
  'tomorrow',
  'today',
  'blocked',
  'severe',
  'unusable',
  'sick',
  'contaminated',
  'outage',
  'broken',
  'emergency',
];

const LOCATION_PATTERNS = [
  /\bhostel\s*[a-z0-9-]+\b/i,
  /\bacademic\s*block\s*[a-z0-9-]*\b/i,
  /\bmain\s*mess\b/i,
  /\bmess\s*(?:hall\s*)?[a-z0-9-]*\b/i,
  /\bprogramming\s*lab\s*[0-9]*\b/i,
  /\belectronics\s*lab\b/i,
  /\bcentral\s*library\b/i,
  /\blibrary\b/i,
  /\bauditorium\b/i,
  /\bseminar\s*hall\s*[a-z0-9]*\b/i,
  /\bexam\s*cell\b/i,
  /\bstudy\s*room\s*[0-9]+\b/i,
  /\bgate\s*[0-9]+\b/i,
  /\broom\s*[0-9]+[a-z]?\b/i,
  /\bwing\s*[a-z0-9]+\b/i,
];

export function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/wi-fi/g, 'wifi')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text = '') {
  const norm = normalizeText(text);
  if (!norm) return [];
  const tokens = norm.split(' ').filter((t) => t.length > 1 && !STOPWORDS.has(t));
  return Array.from(new Set(tokens));
}

export function parseIntake({ title = '', description = '', location = '' }) {
  const combined = `${title} ${description} ${location}`.trim();
  const normalized = normalizeText(combined);

  let detectedLocation = location.trim();
  if (!detectedLocation) {
    for (const pattern of LOCATION_PATTERNS) {
      const match = combined.match(pattern);
      if (match) {
        detectedLocation = match[0].replace(/\s+/g, ' ').trim();
        break;
      }
    }
  }
  if (!detectedLocation) {
    detectedLocation = 'General Campus';
  }

  const urgencySignals = URGENCY_SIGNALS.filter((sig) => normalized.includes(sig));

  let sentiment = 'Constructive / Neutral';
  if (
    urgencySignals.some((s) =>
      ['sparking', 'fire', 'smoke', 'shock', 'emergency', 'dangerous', 'sick', 'contaminated'].includes(s)
    )
  ) {
    sentiment = 'Critical / Alarmed';
  } else if (urgencySignals.length >= 2) {
    sentiment = 'Frustrated / Urgent';
  } else if (urgencySignals.length === 1 || normalized.includes('not working') || normalized.includes('down')) {
    sentiment = 'Concerned';
  }

  const cleanDesc = description.trim() || title.trim();
  const summary =
    cleanDesc.length > 140 ? `${cleanDesc.slice(0, 137).trim()}...` : cleanDesc;

  return {
    building: detectedLocation,
    urgencySignals,
    sentiment,
    summary,
    keywords: tokenize(combined).slice(0, 10),
  };
}

export function computeJaccardSimilarity(textA, textB) {
  const setA = new Set(tokenize(textA));
  const setB = new Set(tokenize(textB));
  if (setA.size === 0 || setB.size === 0) {
    return { score: 0, matchedTokens: [] };
  }
  const matchedTokens = [];
  for (const token of setA) {
    if (setB.has(token)) {
      matchedTokens.push(token);
    }
  }
  const unionSize = new Set([...setA, ...setB]).size;
  const score = unionSize === 0 ? 0 : matchedTokens.length / unionSize;
  return { score, matchedTokens };
}

export function detectDuplicates({ title = '', description = '', location = '' }, existingIssues = [], threshold = 0.35) {
  const queryText = `${title} ${description} ${location}`;
  const openPool = existingIssues.filter(
    (item) =>
      item.status !== 'Resolved' && item.status !== 'Verified' && item.status !== 'Cancelled'
  );

  const candidates = openPool
    .map((issue) => {
      const targetText = `${issue.title} ${issue.description} ${issue.location}`;
      const { score, matchedTokens } = computeJaccardSimilarity(queryText, targetText);
      // Small deterministic location alignment bonus when sharing exact building + >=2 shared tokens
      const sameLocation =
        location.trim() &&
        issue.location &&
        normalizeText(issue.location) === normalizeText(location);
      const adjustedScore = sameLocation && matchedTokens.length >= 2 ? Math.min(1, score + 0.08) : score;
      return {
        issue,
        similarity: Number(adjustedScore.toFixed(2)),
        rawJaccard: Number(score.toFixed(2)),
        matchedTokens,
      };
    })
    .filter((c) => c.similarity >= 0.2)
    .sort((a, b) => b.similarity - a.similarity);

  const bestMatch = candidates.length > 0 && candidates[0].similarity >= threshold ? candidates[0] : null;

  return {
    isDuplicate: Boolean(bestMatch),
    threshold,
    bestMatch,
    candidates: candidates.slice(0, 3),
  };
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesKeyword(normalizedText, kw) {
  const normKw = normalizeText(kw);
  if (!normKw) return false;
  // Use strict word boundaries so short tokens like "bee", "aag", "ac", "lan" do not match substrings like "been" or "package"
  const pattern = new RegExp(`(?:^|\\s)${escapeRegex(normKw)}(?:s|es)?(?:\\s|$)`, 'i');
  return pattern.test(normalizedText);
}

export function getZoneCoAlerts({ title = '', description = '', location = '', category = '', priority = '' }) {
  if (priority !== 'P1' && category !== 'Safety') {
    return { ccRoles: [], zoneWatcher: '' };
  }
  const combined = normalizeText(`${title} ${description} ${location}`);
  const ccRoles = [];
  if (['hostel', 'room', 'dorm', 'corridor', 'wing', 'washroom'].some((k) => matchesKeyword(combined, k))) {
    ccRoles.push('Hostel Warden');
  }
  if (['mess', 'canteen', 'dining', 'kitchen'].some((k) => matchesKeyword(combined, k))) {
    ccRoles.push('Mess Committee Lead');
  }
  if (['lab', 'workshop', 'seminar hall', 'classroom', 'academic block'].some((k) => matchesKeyword(combined, k))) {
    ccRoles.push('Lab Superintendent');
  }
  return {
    ccRoles: Array.from(new Set(ccRoles)),
    zoneWatcher: ccRoles[0] || '',
  };
}

const MAINTENANCE_WORDS =
  /\b(?:leak|leaking|plumb|pipe|tap|flush|drain|washroom|toilet|bathroom|sewage|water cooler|filter|food|mess|spoiled|menu|fan|regulator|light|bulb|tube|switch|socket|ac|air cond|cooler|chair|table|desk|bed|mattress|door|lock|hinge|window|glass|paint|wall|clean|dirty|dust|garbage|broom|sweeping|wifi|wi-fi|internet|lan|router|network|lms|portal|projector|pc|computer|oscilloscope|lab bench|exam|hall ticket|admit card|timetable|grade|bicycle|parking)\b/i;

const PRESENCE_INTRUSION_PATTERN =
  /\b(?:there is|there's|saw|spotted|found|entered|came in|inside|in my|ghus|aaya|aayi|aa gaya|aa gayi)\b/i;

const PRESENCE_ZONE_PATTERN =
  /\b(?:room|hostel|corridor|floor|hall|campus|lab|mess|washroom|bathroom|dorm|wing)\b/i;

const HOSTEL_ZONE_ONLY_TOKENS = new Set(['hostel', 'room', 'corridor', 'wing', 'floor']);

export function evaluateRules({ title = '', description = '', location = '' }, rules = DEFAULT_RULES) {
  const rawCombined = `${title} ${description} ${location}`.trim();
  const combined = normalizeText(rawCombined);
  const activeRules = rules.filter((r) => r.enabled);

  // Enforce strict priority tier evaluation: P1 (RULE-001 -> RULE-002) -> P2 (RULE-003 -> RULE-004) -> P3 -> P4
  const priorityWeight = { P1: 1, P2: 2, P3: 3, P4: 4 };
  const orderedRules = [...activeRules].sort((a, b) => {
    const pDiff = (priorityWeight[a.priority] || 4) - (priorityWeight[b.priority] || 4);
    if (pDiff !== 0) return pDiff;
    return a.id.localeCompare(b.id);
  });

  const matchedRules = [];
  for (const rule of orderedRules) {
    if (!rule.keywords || rule.keywords.length === 0) continue;
    let hits = rule.keywords.filter((kw) => matchesKeyword(combined, kw));
    // Tighten RULE-006: never fire solely on generic location tokens like "hostel" or "room"
    if (rule.id === 'RULE-006') {
      const nonZoneHits = hits.filter((kw) => !HOSTEL_ZONE_ONLY_TOKENS.has(normalizeText(kw)));
      if (nonZoneHits.length === 0) {
        hits = [];
      }
    }
    if (hits.length > 0) {
      matchedRules.push({ rule, hits });
    }
  }

  // Safety-First Unrecognised Presence Guard (runs BEFORE RULE-005/RULE-006 if no RULE-001 keyword already fired)
  const safetyRule = orderedRules.find((r) => r.id === 'RULE-001');
  const hasExplicitP1 = matchedRules.some((m) => m.rule.id === 'RULE-001');
  let safetyPresenceGuardFired = false;

  if (
    safetyRule &&
    !hasExplicitP1 &&
    PRESENCE_INTRUSION_PATTERN.test(rawCombined) &&
    PRESENCE_ZONE_PATTERN.test(rawCombined) &&
    !MAINTENANCE_WORDS.test(rawCombined)
  ) {
    safetyPresenceGuardFired = true;
    matchedRules.unshift({
      rule: safetyRule,
      hits: ['unexpected-presence-guard'],
    });
  }

  matchedRules.sort((a, b) => {
    const pDiff = (priorityWeight[a.rule.priority] || 4) - (priorityWeight[b.rule.priority] || 4);
    if (pDiff !== 0) return pDiff;
    const idDiff = a.rule.id.localeCompare(b.rule.id);
    if (idDiff !== 0) return idDiff;
    return b.hits.length - a.hits.length;
  });

  const fallbackRule =
    orderedRules.find((r) => r.id === 'RULE-007') ||
    DEFAULT_RULES[DEFAULT_RULES.length - 1];

  const primaryEntry = matchedRules[0] || { rule: fallbackRule, hits: ['fallback-default'] };
  const primaryRule = primaryEntry.rule;

  // Dynamic Exam adjustment: non-clash/non-hall-ticket exam questions are P2 12h, clash/admit card is P1 6h
  let effectivePriority = primaryRule.priority;
  let effectiveSla = primaryRule.slaHours;
  if (primaryRule.id === 'RULE-002') {
    const highUrgencyExam = ['clash', 'hall ticket', 'admit card', 'tomorrow', 'today'].some((k) =>
      matchesKeyword(combined, k)
    );
    if (!highUrgencyExam && effectivePriority === 'P1') {
      effectivePriority = 'P2';
      effectiveSla = Math.max(effectiveSla, 12);
    }
  }

  // Urgency amplifier: if critical urgency signals appear on P3, escalate to P2
  const criticalHits = URGENCY_SIGNALS.filter((sig) => matchesKeyword(combined, sig));
  let escalatedBySignal = false;
  if (criticalHits.length >= 2 && effectivePriority === 'P3') {
    effectivePriority = 'P2';
    effectiveSla = Math.min(effectiveSla, 12);
    escalatedBySignal = true;
  }

  const { ccRoles, zoneWatcher } = getZoneCoAlerts({
    title,
    description,
    location,
    category: primaryRule.category,
    priority: effectivePriority,
  });

  const now = new Date();
  const slaDeadline = new Date(now.getTime() + effectiveSla * 60 * 60 * 1000).toISOString();

  const reasoningTrace = safetyPresenceGuardFired
    ? [
        'Safety-first guard: unexpected presence/threat reported in residential or campus zone (no maintenance keyword matched); routed as P1 for rapid human verification.',
        `Fired ${primaryRule.id} (${primaryRule.name}) -> Priority ${effectivePriority}, ${effectiveSla}h SLA.`,
        `Routed to ${primaryRule.assignedRole} (${primaryRule.department}); escalation chain: ${primaryRule.escalationChain.join(' -> ')}.`,
        ...(ccRoles.length > 0
          ? [`Zone Safety Co-Alert CC dispatched to: ${ccRoles.join(', ')}.`]
          : []),
      ]
    : [
        `Parsed tokens & location context -> matched ${primaryEntry.hits.map((h) => `"${h}"`).join(', ')}.`,
        `Fired ${primaryRule.id} (${primaryRule.name}): ${primaryRule.conditionLabel}.`,
        escalatedBySignal
          ? `Urgency amplifier detected (${criticalHits.slice(0, 3).join(', ')}) -> boosted priority to ${effectivePriority} (${effectiveSla}h SLA).`
          : `Assigned SLA target ${effectiveSla}h with priority ${effectivePriority}.`,
        `Routed to ${primaryRule.assignedRole} (${primaryRule.department}); escalation chain: ${primaryRule.escalationChain.join(' -> ')}.`,
        ...(ccRoles.length > 0
          ? [`Zone Safety Co-Alert CC dispatched to: ${ccRoles.join(', ')}.`]
          : []),
      ];

  return {
    category: primaryRule.category,
    ruleMatched: {
      id: primaryRule.id,
      name: primaryRule.name,
      condition: safetyPresenceGuardFired
        ? 'Safety-first unrecognised presence/threat guard in campus zone'
        : primaryRule.conditionLabel,
      matchedKeywords: primaryEntry.hits,
    },
    secondaryRules: matchedRules.slice(1).map((m) => m.rule.id),
    priority: effectivePriority,
    slaHours: effectiveSla,
    slaDeadline,
    department: primaryRule.department,
    assignedRole: primaryRule.assignedRole,
    escalationChain: [...primaryRule.escalationChain],
    ccRoles,
    zoneWatcher,
    safetyPresenceGuardFired,
    reasoningTrace,
  };
}

export function upgradeSafetyTickets(issues = [], rules = DEFAULT_RULES) {
  const safetyRule = rules.find((r) => r.id === 'RULE-001') || DEFAULT_RULES[0];
  let upgradedCount = 0;

  const updatedIssues = issues.map((issue) => {
    if (issue.status === 'Resolved' || issue.status === 'Verified' || issue.status === 'Cancelled') return issue;

    const { ccRoles, zoneWatcher } = getZoneCoAlerts({
      title: issue.title,
      description: issue.description,
      location: issue.location,
      category: issue.category,
      priority: issue.priority,
    });

    if (issue.priority === 'P1') {
      if (ccRoles.length > 0 && (!issue.ccRoles || issue.ccRoles.length === 0)) {
        return { ...issue, ccRoles, zoneWatcher };
      }
      return issue;
    }

    const decision = evaluateRules(
      { title: issue.title, description: issue.description, location: issue.location },
      [safetyRule]
    );

    if (decision.ruleMatched.id === 'RULE-001' && decision.ruleMatched.matchedKeywords[0] !== 'fallback-default') {
      upgradedCount += 1;
      const baseCreatedMs = issue.createdAt ? new Date(issue.createdAt).getTime() : Date.now();
      const tightenedDeadline = new Date(baseCreatedMs + decision.slaHours * 60 * 60 * 1000).toISOString();

      return {
        ...issue,
        category: 'Safety',
        priority: 'P1',
        slaHours: decision.slaHours,
        slaDeadline: tightenedDeadline,
        department: decision.department,
        assignedRole: decision.assignedRole,
        sentiment: 'Urgent / High Alert',
        escalationChain: decision.escalationChain,
        ccRoles: decision.ccRoles,
        zoneWatcher: decision.zoneWatcher,
        ruleMatched: decision.ruleMatched,
        reasoningTrace: [
          ...(issue.reasoningTrace || []),
          `Safety Rule Upgrade: Matched RULE-001 (${decision.ruleMatched.matchedKeywords.join(', ')}) -> upgraded to P1 Safety (2h SLA, Chief Proctor${
            decision.zoneWatcher ? `, Zone Alert CC: ${decision.zoneWatcher}` : ''
          }).`,
        ],
      };
    }

    return issue;
  });

  return { updatedIssues, upgradedCount };
}

export function buildDispatchNotifications({ ticketId, title, decision, building, reporterName }) {
  const now = new Date().toISOString();
  const nextAuthority = decision.escalationChain[1] || decision.escalationChain[0];
  const list = [
    {
      id: `NOTIF-${Date.now()}-1`,
      ticketId,
      channel: 'Student Confirmation',
      recipient: reporterName || 'Student Reporter',
      message: `Ticket ${ticketId} ("${title}") logged under ${decision.category} [${decision.priority}]. Assigned to ${decision.assignedRole}.`,
      timestamp: now,
      type: 'confirmation',
    },
    {
      id: `NOTIF-${Date.now()}-2`,
      ticketId,
      channel: 'Department Alert',
      recipient: `${decision.assignedRole} (${decision.department})`,
      message: `ACTION REQUIRED [${decision.priority}]: ${title} at ${building}. SLA deadline in ${decision.slaHours}h via ${decision.ruleMatched.id}.`,
      timestamp: now,
      type: 'dispatch',
    },
    {
      id: `NOTIF-${Date.now()}-3`,
      ticketId,
      channel: 'Escalation Watchdog',
      recipient: `Auto-Escalation -> ${nextAuthority}`,
      message: `SLA timer armed for ${decision.slaHours}h. Auto-escalation memo queued for ${nextAuthority} if unresolved.`,
      timestamp: now,
      type: 'watchdog',
    },
  ];

  if (Array.isArray(decision.ccRoles) && decision.ccRoles.length > 0) {
    list.push({
      id: `NOTIF-${Date.now()}-4`,
      ticketId,
      channel: 'Urgent Zone Co-Alert (CC)',
      recipient: decision.ccRoles.join(', '),
      message: `ZONE SAFETY CC [${decision.priority}]: ${title} at ${building}. Immediate zone containment requested alongside ${decision.assignedRole}.`,
      timestamp: now,
      type: 'escalation',
    });
  }

  return list;
}

export function generateFormalDocument({
  docType = 'COMPLAINT_LETTER',
  institutionName = 'MMMUT Gorakhpur — Campus Innovation',
  ticketId = 'CP-2026-000',
  title = '',
  summary = '',
  location = '',
  category = '',
  priority = 'P2',
  ruleMatched = '',
  toAuthority = 'Campus Operations',
  department = 'Operations',
  escalationChain = [],
  slaDeadline = new Date().toISOString(),
  requestedAction = '',
  reporterName = 'Campus Student Representative',
  reporterMeta = '',
  customBodyOverride = '',
  visibleEvidenceSummary = '',
  photoDataUrl = '',
  bookingDetails = null,
}) {
  const dateStr = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const slaStr = new Date(slaDeadline).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (docType === 'REQUISITION_SLIP' && bookingDetails) {
    const docId = `REQ-${bookingDetails.id || Date.now().toString().slice(-4)}`;
    const bodyText = [
      `${institutionName.toUpperCase()}`,
      `SMART RESOURCE & LAB REQUISITION SLIP`,
      `====================================================================`,
      `Document Ref  : ${docId}`,
      `Generated On  : ${dateStr}`,
      `Resource Name : ${bookingDetails.resourceName}`,
      `Location      : ${bookingDetails.location}`,
      `Booked By     : ${bookingDetails.bookedBy} (${bookingDetails.department || 'Student Team'})`,
      `Date & Slot   : ${bookingDetails.date} | ${bookingDetails.startTime} - ${bookingDetails.endTime}`,
      `Purpose       : ${bookingDetails.purpose}`,
      `Approval Mode : Automated Clash-Free Verification (Campus Innovation Smart Scheduler)`,
      `--------------------------------------------------------------------`,
      `CLEARANCE & PROTOCOLS:`,
      `1. Zero schedule conflicts verified against live campus resource ledger.`,
      `2. Equipment checklist & power safety check required prior to handover.`,
      `3. Early release encouraged via Campus Innovation to earn +20 Civic Karma XP.`,
      ``,
      `Authorized Digitally By: Lab Superintendent & Campus Innovation Resource Engine`,
    ].join('\n');

    return {
      id: docId,
      docType,
      title: `Lab Requisition — ${bookingDetails.resourceName}`,
      ticketId: bookingDetails.id,
      institutionName,
      createdAt: new Date().toISOString(),
      toAuthority: 'Lab Superintendent / Estate Desk',
      subject: `Resource Clearance: ${bookingDetails.resourceName} (${bookingDetails.startTime}-${bookingDetails.endTime})`,
      bodyText,
    };
  }

  const isEscalation = docType === 'ESCALATION_MEMO';
  const docId = `${isEscalation ? 'ESC' : 'MEMO'}-${ticketId}-${Date.now().toString().slice(-3)}`;
  const actionLine =
    requestedAction ||
    (isEscalation
      ? `Immediate supervisory intervention required due to SLA breach. Please deploy emergency resolution team to ${location} and report action within 2 hours.`
      : `Inspect ${location}, remediate the reported ${category} issue, and update status to Resolved on Campus Innovation prior to the SLA deadline.`);

  const bodyParagraph =
    customBodyOverride ||
    (isEscalation
      ? `This automated Escalation Memo is issued because Ticket ${ticketId} ("${title}") has exceeded its prescribed Service Level Agreement (SLA) threshold. The matter has been escalated to ${toAuthority} in accordance with Campus Innovation Rule ${ruleMatched}.`
      : `This formal complaint memo is auto-generated by Campus Innovation on behalf of ${reporterName}${reporterMeta ? ` (${reporterMeta})` : ''} regarding "${title}" at ${location}. Based on deterministic rule evaluation (${ruleMatched}), this issue is classified as ${priority} and assigned to ${toAuthority} (${department}).`);

  const bodyText = [
    `${institutionName.toUpperCase()}`,
    isEscalation
      ? `URGENT: AUTOMATED SLA BREACH & ESCALATION MEMORANDUM`
      : `FORMAL CAMPUS ISSUE COMPLAINT & ACTION MEMORANDUM`,
    `====================================================================`,
    `Document ID   : ${docId}`,
    `Ticket ID     : ${ticketId}`,
    `Date Issued   : ${dateStr}`,
    `To Authority  : ${toAuthority} (${department})`,
    `CC Chain      : ${escalationChain.join(' -> ') || 'Dean Student Welfare'}`,
    `Category      : ${category} | Priority: ${priority}`,
    `Location      : ${location}`,
    `Rule Matched  : ${ruleMatched}`,
    `SLA Deadline  : ${slaStr}`,
    `--------------------------------------------------------------------`,
    `SUBJECT: [${priority}] ${title} — ${location}`,
    ``,
    `1. ISSUE SUMMARY:`,
    `${bodyParagraph}`,
    ``,
    `Detailed Intake Summary:`,
    `${summary}`,
    ...(photoDataUrl || (visibleEvidenceSummary && !visibleEvidenceSummary.startsWith('No photo'))
      ? [
          ``,
          `Visual Evidence Attached:`,
          `${visibleEvidenceSummary || 'Photo evidence attached with ticket (see image below).'}`,
        ]
      : []),
    ``,
    `2. REQUESTED ADMINISTRATIVE ACTION:`,
    `${actionLine}`,
    ``,
    `3. VERIFICATION & AUDIT:`,
    `Upon completion, the student community will verify the fix on Campus Innovation to close the civic audit trail.`,
    ``,
    `Issued Automatically By: Campus Innovation Agentic Governance Engine`,
  ].join('\n');

  return {
    id: docId,
    docType,
    title: `${isEscalation ? 'Escalation Memo' : 'Complaint Letter'} — ${ticketId}`,
    ticketId,
    institutionName,
    createdAt: new Date().toISOString(),
    toAuthority,
    subject: `[${priority}] ${title}`,
    priority,
    location,
    category,
    ruleMatched,
    slaDeadline,
    summary,
    photoDataUrl: photoDataUrl || '',
    visibleEvidenceSummary: visibleEvidenceSummary || '',
    bodyText,
  };
}

export const AUTHORITY_EMAIL_MAP = {
  'Chief Proctor': 'proctor-demo@example.com',
  'Dean Student Welfare': 'proctor-demo@example.com',
  'Campus Director': 'proctor-demo@example.com',
  'Controller of Examinations': 'examcell-demo@example.com',
  'Dean Academics': 'examcell-demo@example.com',
  Registrar: 'examcell-demo@example.com',
  'Mess Committee Lead': 'mess-demo@example.com',
  'Chief Warden': 'hostel-demo@example.com',
  'Lab Superintendent': 'labs-demo@example.com',
  'HOD Facilities': 'labs-demo@example.com',
  'Dean Infrastructure': 'labs-demo@example.com',
  'Network Operations Lead': 'it-demo@example.com',
  'Chief Information Officer': 'it-demo@example.com',
  'Dean Administration': 'ops-demo@example.com',
  'Hostel Warden': 'hostel-demo@example.com',
  'Estate Officer': 'hostel-demo@example.com',
  'Campus Operations Coordinator': 'ops-demo@example.com',
};

const CATEGORY_EMAIL_MAP = {
  Safety: 'proctor-demo@example.com',
  'Exam & Academics': 'examcell-demo@example.com',
  Mess: 'mess-demo@example.com',
  'Labs & Infra': 'labs-demo@example.com',
  'Wi-Fi & IT': 'it-demo@example.com',
  Hostel: 'hostel-demo@example.com',
};

export function getAuthorityEmail(assignedRole = '', category = '') {
  return (
    AUTHORITY_EMAIL_MAP[assignedRole] ||
    CATEGORY_EMAIL_MAP[category] ||
    'ops-demo@example.com'
  );
}

function buildIssueEmailDraft({
  toEmail = 'ops-demo@example.com',
  id = 'CP-2026-000',
  title = 'Campus Issue Alert',
  priority = 'P2',
  location = 'Campus',
  category = 'General',
  status = 'Open',
  slaLabel = 'Active',
  assignedRole = 'Campus Operations',
  ruleId = 'RULE-AUTO',
  description = '',
}) {
  const cleanTitle = String(title || 'Campus Issue Alert')
    .replace(/^\[P[1-4]\]\s*/i, '')
    .trim();
  const subject = `[${priority}] ${id} - ${cleanTitle}`;
  const body = [
    `Campus Innovation Automated Alert`,
    `----------------------------------------`,
    `Ticket ID      : ${id}`,
    `Priority       : ${priority}`,
    `Location       : ${location}`,
    `Category       : ${category}`,
    `Status         : ${status}`,
    `SLA Status     : ${slaLabel}`,
    `Assigned Owner : ${assignedRole}`,
    `Rule ID        : ${ruleId}`,
    ``,
    `Description:`,
    `${description}`,
  ].join('\n');

  const safeRecipient = (toEmail || 'ops-demo@example.com').trim().replace(/[\s?#&]/g, '');
  return { safeRecipient, subject, body };
}

export function buildIssueMailtoHref(params) {
  const { safeRecipient, subject, body } = buildIssueEmailDraft(params);
  return `mailto:${safeRecipient}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function buildIssueGmailHref(params) {
  const { safeRecipient, subject, body } = buildIssueEmailDraft(params);
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${safeRecipient}&su=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function runDeterministicPipeline(input, existingIssues = [], rules = DEFAULT_RULES, institutionName = 'MMMUT Gorakhpur — Campus Innovation') {
  const startMs = performance.now ? performance.now() : Date.now();
  const parsed = parseIntake(input);
  const effectiveLocation = input.location?.trim() || parsed.building;
  const duplicate = detectDuplicates(
    { ...input, location: effectiveLocation },
    existingIssues
  );
  const decision = evaluateRules(
    { ...input, location: effectiveLocation },
    rules
  );
  const draftTicketId = input.ticketId || `CP-2026-${Math.floor(100 + Math.random() * 899)}`;
  const hasPhoto = Boolean(input.photoDataUrl);
  const evidenceText =
    input.visibleEvidenceSummary ||
    (hasPhoto ? 'Campus photo attached by student reporter.' : 'No photo attached — text-based triage.');

  const document = generateFormalDocument({
    docType: 'COMPLAINT_LETTER',
    institutionName,
    ticketId: draftTicketId,
    title: input.title,
    summary: parsed.summary,
    location: effectiveLocation,
    category: decision.category,
    priority: decision.priority,
    ruleMatched: `${decision.ruleMatched.id} (${decision.ruleMatched.name})`,
    toAuthority: decision.assignedRole,
    department: decision.department,
    escalationChain: decision.escalationChain,
    slaDeadline: decision.slaDeadline,
    reporterName: input.reporterName || 'Student Reporter',
    reporterMeta: [input.reporterBranch, input.reporterHostel].filter(Boolean).join(', '),
    photoDataUrl: input.photoDataUrl || '',
    visibleEvidenceSummary: evidenceText,
  });

  const notifications = buildDispatchNotifications({
    ticketId: draftTicketId,
    title: input.title,
    decision,
    building: effectiveLocation,
    reporterName: input.reporterName,
  });

  const elapsedMs = Math.max(1, Math.round((performance.now ? performance.now() : Date.now()) - startMs));
  const effectiveSentiment =
    decision.priority === 'P1' || decision.ruleMatched.id === 'RULE-001'
      ? 'Urgent / High Alert'
      : parsed.sentiment;

  return {
    ticketId: draftTicketId,
    engineMode: 'Deterministic Rule Engine',
    mode: 'deterministic',
    triageMs: elapsedMs,
    confidence: 88,
    hazardDetected: decision.priority === 'P1',
    visibleEvidenceSummary: evidenceText,
    aiReasoning: decision.safetyPresenceGuardFired
      ? decision.reasoningTrace[0]
      : decision.reasoningTrace[1] || decision.reasoningTrace[0],
    photoDataUrl: input.photoDataUrl || '',
    parsed: { ...parsed, sentiment: effectiveSentiment, building: effectiveLocation },
    duplicate,
    decision,
    notifications,
    document,
  };
}

export async function checkAiEngineStatus() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch('/api/triage', { method: 'GET', signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return { aiConfigured: false, mode: 'deterministic' };
    const data = await res.json();
    return {
      aiConfigured: Boolean(data?.aiConfigured),
      mode: data?.aiConfigured ? 'gemini' : 'deterministic',
      model: data?.model || null,
    };
  } catch {
    clearTimeout(timeoutId);
    return { aiConfigured: false, mode: 'deterministic' };
  }
}

export async function analyzePhotoWithAI({
  imageBase64,
  imageMimeType = 'image/jpeg',
  location = '',
  description = '',
  institutionName = 'MMMUT Gorakhpur — Campus Innovation',
}) {
  const startMs = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        analyzeOnly: true,
        imageBase64,
        imageMimeType,
        location,
        description,
        institutionName,
      }),
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data?.ok && data?.mode === 'gemini') {
        return data;
      }
      return {
        ok: false,
        mode: 'deterministic',
        fallbackReason: data?.fallbackReason || 'Gemini Vision key not configured on server',
        triageMs: data?.triageMs || Date.now() - startMs,
      };
    }
  } catch {
    clearTimeout(timeoutId);
  }

  return {
    ok: false,
    mode: 'deterministic',
    fallbackReason: 'Vision API unavailable locally; using Smart Rule Fallback',
    triageMs: Date.now() - startMs,
  };
}

export async function runHybridTriage(
  input,
  existingIssues = [],
  rules = DEFAULT_RULES,
  institutionName = 'MMMUT Gorakhpur — Campus Innovation'
) {
  const startMs = Date.now();
  // Always compute deterministic pipeline first (fast, offline-safe, zero-failure)
  const baseResult = runDeterministicPipeline(input, existingIssues, rules, institutionName);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        title: input.title,
        description: input.description,
        location: baseResult.parsed.building,
        institutionName,
        imageBase64: input.imageBase64 || '',
        imageMimeType: input.imageMimeType || 'image/jpeg',
        deterministicContext: {
          category: baseResult.decision.category,
          priority: baseResult.decision.priority,
          ruleId: baseResult.decision.ruleMatched.id,
          assignedRole: baseResult.decision.assignedRole,
          slaHours: baseResult.decision.slaHours,
        },
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        ...baseResult,
        fallbackReason: `API HTTP ${response.status}`,
      };
    }

    const data = await response.json();
    if (!data?.ok || data?.mode !== 'gemini') {
      return {
        ...baseResult,
        fallbackReason: data?.fallbackReason || 'Deterministic rule engine active',
      };
    }

    // Never allow Gemini to downgrade a deterministic P1 RULE-001 safety hazard
    const isDeterministicP1Safety = baseResult.decision.ruleMatched.id === 'RULE-001';
    const finalPriority = isDeterministicP1Safety
      ? 'P1'
      : data.priority || baseResult.decision.priority;
    const finalCategory = isDeterministicP1Safety
      ? 'Safety'
      : data.category || baseResult.decision.category;
    const finalSlaHours = isDeterministicP1Safety
      ? Math.min(baseResult.decision.slaHours, data.slaHours || 2)
      : data.slaHours || baseResult.decision.slaHours;
    const finalDepartment = isDeterministicP1Safety
      ? baseResult.decision.department
      : data.suggestedDepartment || baseResult.decision.department;
    const finalSummary = data.formalSummary || baseResult.parsed.summary;
    const finalTitle = data.title || input.title;
    const finalSignals =
      Array.isArray(data.urgencySignals) && data.urgencySignals.length > 0
        ? Array.from(new Set([...baseResult.parsed.urgencySignals, ...data.urgencySignals]))
        : baseResult.parsed.urgencySignals;

    const slaDeadline = new Date(Date.now() + finalSlaHours * 60 * 60 * 1000).toISOString();

    const enhancedDocument = generateFormalDocument({
      docType: 'COMPLAINT_LETTER',
      institutionName,
      ticketId: baseResult.ticketId,
      title: finalTitle,
      summary: finalSummary,
      location: baseResult.parsed.building,
      category: finalCategory,
      priority: finalPriority,
      ruleMatched: `${baseResult.decision.ruleMatched.id} (${baseResult.decision.ruleMatched.name})`,
      toAuthority: baseResult.decision.assignedRole,
      department: finalDepartment,
      escalationChain: baseResult.decision.escalationChain,
      slaDeadline,
      requestedAction: data.requestedAction || '',
      customBodyOverride: finalSummary,
      photoDataUrl: input.photoDataUrl || '',
      visibleEvidenceSummary: data.visibleEvidenceSummary || '',
      reporterName: input.reporterName || 'Student Reporter',
      reporterMeta: [input.reporterBranch, input.reporterHostel].filter(Boolean).join(', '),
    });

    return {
      ...baseResult,
      engineMode: 'Hybrid: Gemini + Rules',
      mode: 'gemini',
      modelUsed: data.modelUsed || data.model || 'gemini-2.5-flash',
      triageMs: data.triageMs || Date.now() - startMs,
      confidence: data.confidence || 92,
      hazardDetected: Boolean(data.hazardDetected),
      visibleEvidenceSummary: data.visibleEvidenceSummary || baseResult.visibleEvidenceSummary,
      aiReasoning: data.aiReasoning || 'Multimodal Gemini Flash classification + IF/THEN SLA routing.',
      suggestedTitle: finalTitle,
      parsed: {
        ...baseResult.parsed,
        summary: finalSummary,
        sentiment: isDeterministicP1Safety
          ? 'Urgent / High Alert'
          : data.sentiment || baseResult.parsed.sentiment,
        urgencySignals: finalSignals,
      },
      decision: {
        ...baseResult.decision,
        category: finalCategory,
        priority: finalPriority,
        slaHours: finalSlaHours,
        slaDeadline,
        department: finalDepartment,
        reasoningTrace: [
          ...baseResult.decision.reasoningTrace,
          `Gemini Multimodal (${data.modelUsed || data.model || 'gemini-2.5-flash'}): ${data.aiReasoning || 'Verified category, priority & visual evidence.'}`,
        ],
      },
      document: enhancedDocument,
    };
  } catch {
    clearTimeout(timeoutId);
    return {
      ...baseResult,
      fallbackReason: 'Network or timeout fallback to deterministic rules',
    };
  }
}

export function simulateSlaAdvance(issues, hoursToAdd, institutionName) {
  const nowMs = Date.now();
  const newlyEscalated = [];
  const generatedDocs = [];
  const generatedNotifications = [];
  const activityEntries = [];

  const updatedIssues = issues.map((issue) => {
    if (issue.status === 'Resolved' || issue.status === 'Verified' || issue.status === 'Cancelled') {
      return issue;
    }

    // Shift slaDeadline backward by hoursToAdd to simulate time passing cleanly in UI countdowns
    const oldDeadlineMs = new Date(issue.slaDeadline).getTime();
    const newDeadlineMs = oldDeadlineMs - hoursToAdd * 60 * 60 * 1000;
    const newDeadlineIso = new Date(newDeadlineMs).toISOString();

    const isBreached = newDeadlineMs <= nowMs;
    if (!isBreached) {
      return {
        ...issue,
        slaDeadline: newDeadlineIso,
      };
    }

    const currentLevel = issue.escalationLevel || 0;
    const chain = issue.escalationChain || [issue.assignedRole, 'Dean Student Welfare'];
    const nextLevel = Math.min(chain.length - 1, currentLevel + 1);
    const nextAuthority = chain[nextLevel] || chain[chain.length - 1];
    const didAdvanceAuthority = nextLevel > currentLevel || issue.status !== 'Escalated';

    if (!didAdvanceAuthority) {
      return {
        ...issue,
        slaDeadline: newDeadlineIso,
      };
    }

    const escalationEvent = {
      timestamp: new Date().toISOString(),
      from: issue.assignedRole,
      to: nextAuthority,
      reason: `SLA breached during +${hoursToAdd}h simulation window`,
    };

    const memo = generateFormalDocument({
      docType: 'ESCALATION_MEMO',
      institutionName,
      ticketId: issue.id,
      title: issue.title,
      summary: issue.summary || issue.description,
      location: issue.location,
      category: issue.category,
      priority: issue.priority,
      ruleMatched: issue.ruleMatched?.id || 'SLA-WATCHDOG',
      toAuthority: nextAuthority,
      department: issue.department,
      escalationChain: chain,
      slaDeadline: newDeadlineIso,
      photoDataUrl: issue.photoDataUrl || '',
      visibleEvidenceSummary: issue.visibleEvidenceSummary || '',
    });

    const notif = {
      id: `NOTIF-ESC-${issue.id}-${Date.now()}`,
      ticketId: issue.id,
      channel: 'Auto-Escalation Alert',
      recipient: nextAuthority,
      message: `SLA BREACHED (+${hoursToAdd}h sim): ${issue.id} ("${issue.title}") escalated from ${issue.assignedRole} to ${nextAuthority}. Escalation Memo ${memo.id} generated.`,
      timestamp: new Date().toISOString(),
      type: 'escalation',
    };

    newlyEscalated.push(issue.id);
    generatedDocs.push(memo);
    generatedNotifications.push(notif);
    activityEntries.push({
      id: `ACT-ESC-${issue.id}-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'escalation',
      title: `Auto-Escalated ${issue.id} -> ${nextAuthority}`,
      detail: `SLA deadline breached (+${hoursToAdd}h simulated). Formal Escalation Memo ${memo.id} issued.`,
    });

    return {
      ...issue,
      status: 'Escalated',
      assignedRole: nextAuthority,
      escalationLevel: nextLevel,
      slaDeadline: newDeadlineIso,
      escalationHistory: [...(issue.escalationHistory || []), escalationEvent],
    };
  });

  return {
    updatedIssues,
    newlyEscalated,
    generatedDocs,
    generatedNotifications,
    activityEntries,
  };
}

export function getSlaRemainingInfo(slaDeadline, status) {
  if (status === 'Cancelled') {
    return { label: 'Cancelled (SLA Halted)', percentRemaining: 0, breached: false, hoursLeft: 999 };
  }
  if (status === 'Resolved' || status === 'Verified') {
    return { label: 'SLA Met', percentRemaining: 100, breached: false, hoursLeft: 0 };
  }
  const diffMs = new Date(slaDeadline).getTime() - Date.now();
  const hoursLeft = diffMs / (1000 * 60 * 60);
  if (hoursLeft <= 0) {
    const overdue = Math.abs(hoursLeft);
    return {
      label: `Breached (${overdue.toFixed(1)}h ago)`,
      percentRemaining: 0,
      breached: true,
      hoursLeft,
    };
  }
  return {
    label: `${hoursLeft.toFixed(1)}h left`,
    percentRemaining: Math.min(100, Math.max(8, Math.round((hoursLeft / 24) * 100))),
    breached: false,
    hoursLeft,
  };
}

export function sortIssuesByPriority(issues = []) {
  const priorityRank = { P1: 1, P2: 2, P3: 3, P4: 4 };
  const getGroupRank = (s) => {
    if (s === 'Cancelled') return 2;
    if (s === 'Resolved' || s === 'Verified') return 1;
    return 0;
  };

  return [...issues].sort((a, b) => {
    // 1) Open / In Progress / Escalated -> Resolved / Verified -> Cancelled
    const groupA = getGroupRank(a.status);
    const groupB = getGroupRank(b.status);
    if (groupA !== groupB) return groupA - groupB;

    // 2) Priority rank: P1 -> P2 -> P3 -> P4
    const rankA = priorityRank[a.priority] || 4;
    const rankB = priorityRank[b.priority] || 4;
    if (rankA !== rankB) return rankA - rankB;

    // 3) Within same priority: Breached / Escalated first, then smallest remaining SLA time first
    const slaA = getSlaRemainingInfo(a.slaDeadline, a.status);
    const slaB = getSlaRemainingInfo(b.slaDeadline, b.status);
    const urgentA = slaA.breached || a.status === 'Escalated' ? 0 : 1;
    const urgentB = slaB.breached || b.status === 'Escalated' ? 0 : 1;
    if (urgentA !== urgentB) return urgentA - urgentB;

    return slaA.hoursLeft - slaB.hoursLeft;
  });
}

export function escalateSingleIssue(issue, institutionName = 'MMMUT Gorakhpur — Campus Innovation') {
  const currentLevel = issue.escalationLevel || 0;
  const chain = issue.escalationChain || [issue.assignedRole, 'Dean Student Welfare'];
  const nextLevel = Math.min(chain.length - 1, currentLevel + 1);
  const nextAuthority = chain[nextLevel] || chain[chain.length - 1];

  const escalationEvent = {
    timestamp: new Date().toISOString(),
    from: issue.assignedRole,
    to: nextAuthority,
    reason: `Manual authority escalation triggered by ${issue.assignedRole}`,
  };

  const memo = generateFormalDocument({
    docType: 'ESCALATION_MEMO',
    institutionName,
    ticketId: issue.id,
    title: issue.title,
    summary: issue.summary || issue.description,
    location: issue.location,
    category: issue.category,
    priority: issue.priority,
    ruleMatched: issue.ruleMatched?.id || 'SLA-ESCALATION',
    toAuthority: nextAuthority,
    department: issue.department,
    escalationChain: chain,
    slaDeadline: issue.slaDeadline,
    photoDataUrl: issue.photoDataUrl || '',
    visibleEvidenceSummary: issue.visibleEvidenceSummary || '',
  });

  const notif = {
    id: `NOTIF-MAN-ESC-${issue.id}-${Date.now()}`,
    ticketId: issue.id,
    channel: 'Authority Escalation',
    recipient: nextAuthority,
    message: `ESCALATED: ${issue.id} ("${issue.title}") escalated from ${issue.assignedRole} to ${nextAuthority}. Memo ${memo.id} generated.`,
    timestamp: new Date().toISOString(),
    type: 'escalation',
  };

  const act = {
    id: `ACT-MAN-ESC-${issue.id}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type: 'escalation',
    title: `Escalated ${issue.id} -> ${nextAuthority}`,
    detail: `Authority escalated ticket from ${issue.assignedRole} to ${nextAuthority}. Escalation Memo ${memo.id} issued.`,
  };

  return {
    updatedIssue: {
      ...issue,
      status: 'Escalated',
      assignedRole: nextAuthority,
      escalationLevel: nextLevel,
      escalationHistory: [...(issue.escalationHistory || []), escalationEvent],
    },
    memo,
    notif,
    act,
  };
}
