import React, { useEffect, useState } from 'react';
import {
  Award,
  Bot,
  Building2,
  ClipboardList,
  Cpu,
  Flame,
  LayoutDashboard,
  Layers,
  Menu,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { DEFAULT_INSTITUTION_NAME, createSeedState, getLevelInfo } from './data/seedData.js';
import {
  AUTHORITY_ROLES,
  DEFAULT_RULES,
  checkAiEngineStatus,
  escalateSingleIssue,
  simulateSlaAdvance,
  upgradeSafetyTickets,
} from './lib/agentEngine.js';
import OverviewDashboard from './components/OverviewDashboard.jsx';
import SubmitIssueView from './components/SubmitIssueView.jsx';
import IssuesBoardView from './components/IssuesBoardView.jsx';
import ResourcesView from './components/ResourcesView.jsx';
import AutomationLabView from './components/AutomationLabView.jsx';
import LeaderboardView from './components/LeaderboardView.jsx';
import DocumentPreviewModal from './components/DocumentPreviewModal.jsx';

const STORAGE_KEY = 'campus_innovation_state_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.issues) || !Array.isArray(parsed.rules)) {
      return createSeedState();
    }
    const freshSeed = createSeedState();
    let nextState = parsed;

    // Migrate legacy default campus header cleanly while preserving user-edited institution names
    const legacyDefaults = [
      '',
      'National Institute of Technology — Innovation Campus',
      'CampusPilot University',
    ];
    if (!nextState.institutionName || legacyDefaults.includes(nextState.institutionName)) {
      nextState = {
        ...nextState,
        institutionName: DEFAULT_INSTITUTION_NAME,
      };
    }

    // One-time non-destructive backfill of CP-2026-109..114 for existing browser sessions
    if ((nextState.seedRevision || 1) < 2) {
      const existingIds = new Set(nextState.issues.map((i) => i.id));
      const newSeedIssues = freshSeed.issues.filter((i) => !existingIds.has(i.id));
      nextState = {
        ...nextState,
        seedRevision: 2,
        issues: [...nextState.issues, ...newSeedIssues],
      };
    }

    // Sync expanded RULE-001 safety/wildlife & tightened RULE-006 keywords into stored rules while keeping custom SLA/priority edits
    const defaultSafetyRule = DEFAULT_RULES[0];
    const defaultHostelRule = DEFAULT_RULES.find((r) => r.id === 'RULE-006');
    const syncedRules = nextState.rules.map((r) => {
      if (r.id === 'RULE-001') {
        const mergedKeywords = Array.from(new Set([...(r.keywords || []), ...defaultSafetyRule.keywords]));
        return {
          ...r,
          name: defaultSafetyRule.name,
          conditionLabel: defaultSafetyRule.conditionLabel,
          keywords: mergedKeywords,
        };
      }
      if (r.id === 'RULE-006' && defaultHostelRule) {
        return {
          ...r,
          conditionLabel: defaultHostelRule.conditionLabel,
          keywords: [...defaultHostelRule.keywords],
        };
      }
      return r;
    });

    // Safely upgrade any non-resolved legacy safety/wildlife tickets (e.g. snake intrusion) to P1 RULE-001
    const { updatedIssues } = upgradeSafetyTickets(nextState.issues, syncedRules);

    return {
      ...nextState,
      rules: syncedRules,
      issues: updatedIssues,
    };
  } catch {
    return createSeedState();
  }
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview Dashboard', sub: 'Transparency & SLA', icon: LayoutDashboard },
  { id: 'submit', label: '10-Sec Quick Report', sub: 'Photo Vision & Voice AI', icon: PlusCircle },
  { id: 'issues', label: 'Issues & Escalations', sub: 'Triage & Verification', icon: ClipboardList },
  { id: 'resources', label: 'Smart Rooms & Labs', sub: 'Clash-Free Booking', icon: Building2 },
  { id: 'automation', label: 'Automation & Rules Lab', sub: 'Track 02 Showcase', icon: Cpu },
  { id: 'leaderboard', label: 'Civic Karma & Quests', sub: 'Track 03 Showcase', icon: Award },
];

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('overview');
  const [viewAsRole, setViewAsRole] = useState('student');
  const [simpleView, setSimpleView] = useState(false);
  const [aiStatus, setAiStatus] = useState('deterministic'); // 'gemini' | 'deterministic'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefillScenario, setPrefillScenario] = useState(null);
  const [modalDoc, setModalDoc] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastSimMessage, setLastSimMessage] = useState('');

  useEffect(() => {
    checkAiEngineStatus().then((status) => {
      if (status?.mode === 'gemini') {
        setAiStatus('gemini');
      } else {
        setAiStatus('deterministic');
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Quota guard: strip large photo attachments from older tickets before retrying
      try {
        const trimmed = {
          ...state,
          issues: state.issues.map((issue, idx) =>
            idx > 2 && issue.photoDataUrl ? { ...issue, photoDataUrl: '' } : issue
          ),
          documents: state.documents.map((doc, idx) =>
            idx > 2 && doc.photoDataUrl ? { ...doc, photoDataUrl: '' } : doc
          ),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // Ignore if storage completely unavailable
      }
    }
  }, [state]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3600);
  };

  const applyXpAndStats = (prev, xpDelta, statDelta = {}, leaderboardDeltas = {}) => {
    const nextStats = { ...prev.userProfile.stats };
    for (const [k, v] of Object.entries(statDelta)) {
      nextStats[k] = (nextStats[k] || 0) + v;
    }

    const nextLeaderboard = prev.leaderboard.map((team) => {
      if (team.name !== prev.userProfile.hostel) return team;
      return {
        ...team,
        xp: team.xp + xpDelta,
        issuesVerified: team.issuesVerified + (leaderboardDeltas.issuesVerified || 0),
        duplicatesSaved: team.duplicatesSaved + (leaderboardDeltas.duplicatesSaved || 0),
      };
    });

    return {
      userProfile: {
        ...prev.userProfile,
        xp: prev.userProfile.xp + xpDelta,
        stats: nextStats,
      },
      leaderboard: nextLeaderboard,
    };
  };

  const handleResetDemo = () => {
    const fresh = createSeedState();
    setState(fresh);
    setViewAsRole('student');
    setLastSimMessage('');
    setModalDoc(null);
    showToast('Demo data reset cleanly to initial hackathon seed state.');
  };

  const handleChangeViewAsRole = (nextRole) => {
    setViewAsRole(nextRole);
    if (nextRole !== 'student') {
      setSimpleView(false);
      setActiveTab('issues');
      const roleLabel = AUTHORITY_ROLES.find((r) => r.id === nextRole)?.label || nextRole;
      showToast(`Switched to Authority Portal: ${roleLabel}`);
    } else {
      showToast('Switched back to Student View');
    }
  };

  const handleUpdateInstitution = (newName) => {
    setState((prev) => ({
      ...prev,
      institutionName: newName,
    }));
  };

  const handleLaunchScenario = (scenario) => {
    setPrefillScenario(scenario);
    setActiveTab('submit');
  };

  const handleCreateIssue = (formInput, triageResult) => {
    const newIssue = {
      id: triageResult.ticketId,
      isDemo: false,
      title: formInput.title,
      description: formInput.description,
      summary: triageResult.parsed.summary,
      location: triageResult.parsed.building,
      category: triageResult.decision.category,
      priority: triageResult.decision.priority,
      status: 'Open',
      slaHours: triageResult.decision.slaHours,
      slaDeadline: triageResult.decision.slaDeadline,
      department: triageResult.decision.department,
      assignedRole: triageResult.decision.assignedRole,
      escalationChain: triageResult.decision.escalationChain,
      escalationLevel: 0,
      ccRoles: triageResult.decision.ccRoles || [],
      zoneWatcher: triageResult.decision.zoneWatcher || '',
      upvotes: 1,
      reporterName: formInput.reporterName || state.userProfile.name,
      reporterBranch: formInput.reporterBranch || state.userProfile.branch,
      reporterHostel: formInput.reporterHostel || 'Hostel B',
      sentiment: triageResult.parsed.sentiment,
      urgencySignals: triageResult.parsed.urgencySignals,
      engineMode: triageResult.engineMode,
      mode: triageResult.mode || 'deterministic',
      triageMs: triageResult.triageMs || 1,
      confidence: triageResult.confidence || 88,
      hazardDetected: Boolean(triageResult.hazardDetected),
      visibleEvidenceSummary: triageResult.visibleEvidenceSummary || '',
      aiReasoning: triageResult.aiReasoning || '',
      photoDataUrl: formInput.photoDataUrl || triageResult.photoDataUrl || '',
      ruleMatched: triageResult.decision.ruleMatched,
      reasoningTrace: triageResult.decision.reasoningTrace,
      escalationHistory: [],
      createdAt: new Date().toISOString(),
    };

    const actEntry = {
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'triage',
      title: `Triaged ${newIssue.id} via ${triageResult.decision.ruleMatched.id} (${newIssue.priority})`,
      detail: `${newIssue.title} routed to ${newIssue.assignedRole} (${triageResult.engineMode}).`,
    };

    const isMess = newIssue.category === 'Mess' ? 1 : 0;

    setState((prev) => ({
      ...prev,
      issues: [newIssue, ...prev.issues],
      notifications: [...triageResult.notifications, ...prev.notifications],
      documents: [triageResult.document, ...prev.documents],
      activityLog: [actEntry, ...prev.activityLog],
      ...applyXpAndStats(prev, 20, { submitted: 1, messSubmitted: isMess }),
    }));

    showToast(`Ticket ${newIssue.id} dispatched to ${newIssue.assignedRole} (+20 XP)`);
  };

  const handleUpvoteDuplicate = (issueId) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;

      const updatedIssues = prev.issues.map((i) =>
        i.id === issueId ? { ...i, upvotes: i.upvotes + 1 } : i
      );

      const notif = {
        id: `NOTIF-DUP-${Date.now()}`,
        ticketId: issueId,
        channel: 'Duplicate Cluster',
        recipient: target.department,
        message: `Prevented duplicate ticket! Clustered user report onto ${issueId} (${target.upvotes + 1} affected students).`,
        timestamp: new Date().toISOString(),
        type: 'confirmation',
      };

      const act = {
        id: `ACT-DUP-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'duplicate',
        title: `Clustered Duplicate onto ${issueId}`,
        detail: `Upvoted existing issue instead of creating duplicate spam (+25 Civic Karma XP).`,
      };

      return {
        ...prev,
        issues: updatedIssues,
        notifications: [notif, ...prev.notifications],
        activityLog: [act, ...prev.activityLog],
        ...applyXpAndStats(prev, 25, { duplicatesPrevented: 1 }, { duplicatesSaved: 1 }),
      };
    });
    showToast(`Merged & upvoted ${issueId}! +25 Civic Karma XP awarded.`);
  };

  const handleUpvoteIssue = (issueId) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) => (i.id === issueId ? { ...i, upvotes: i.upvotes + 1 } : i)),
      ...applyXpAndStats(prev, 5),
    }));
    showToast(`Upvoted ${issueId} (+5 XP)`);
  };

  const handleUpdateIssueStatus = (issueId, newStatus) => {
    setState((prev) => {
      const updatedIssues = prev.issues.map((i) =>
        i.id === issueId ? { ...i, status: newStatus } : i
      );
      const act = {
        id: `ACT-STS-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'status',
        title: `${issueId} marked ${newStatus}`,
        detail: `Status updated in live Operations Board.`,
      };
      return {
        ...prev,
        issues: updatedIssues,
        activityLog: [act, ...prev.activityLog],
      };
    });
    showToast(`${issueId} updated to ${newStatus}`);
  };

  const handleVerifyFix = (issueId) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target || target.status === 'Verified') return prev;
      const updatedIssues = prev.issues.map((i) =>
        i.id === issueId ? { ...i, status: 'Verified' } : i
      );
      const act = {
        id: `ACT-VER-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'verification',
        title: `Civic Verification Completed: ${issueId}`,
        detail: `Student verified fix for "${target.title}". +30 Civic Karma XP awarded.`,
      };
      return {
        ...prev,
        issues: updatedIssues,
        activityLog: [act, ...prev.activityLog],
        ...applyXpAndStats(prev, 30, { verifiedCount: 1 }, { issuesVerified: 1 }),
      };
    });
    showToast(`Fix verified for ${issueId}! +30 Civic Karma XP awarded.`);
  };

  const handleEscalateIssueNow = (issueId) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target || target.status === 'Resolved' || target.status === 'Verified') return prev;
      const { updatedIssue, memo, notif, act } = escalateSingleIssue(target, prev.institutionName);
      showToast(`${issueId} escalated to ${updatedIssue.assignedRole}; Escalation Memo ${memo.id} generated.`);
      return {
        ...prev,
        issues: prev.issues.map((i) => (i.id === issueId ? updatedIssue : i)),
        documents: [memo, ...prev.documents],
        notifications: [notif, ...prev.notifications],
        activityLog: [act, ...prev.activityLog],
        ...applyXpAndStats(prev, 10, { escalationsTriggered: 1 }),
      };
    });
  };

  const handleSimulateSla = (hours) => {
    setState((prev) => {
      const sim = simulateSlaAdvance(prev.issues, hours, prev.institutionName);
      const summaryMsg =
        sim.newlyEscalated.length > 0
          ? `Simulated +${hours}h: Auto-escalated ${sim.newlyEscalated.length} ticket(s) (${sim.newlyEscalated.join(', ')}) & issued Escalation Memo(s)!`
          : `Simulated +${hours}h: SLA deadlines shifted; all active tickets still within threshold.`;
      setLastSimMessage(summaryMsg);
      showToast(summaryMsg);

      return {
        ...prev,
        simHoursOffset: prev.simHoursOffset + hours,
        issues: sim.updatedIssues,
        documents: [...sim.generatedDocs, ...prev.documents],
        notifications: [...sim.generatedNotifications, ...prev.notifications],
        activityLog: [...sim.activityEntries, ...prev.activityLog],
        ...applyXpAndStats(prev, 10, { escalationsTriggered: 1 }),
      };
    });
  };

  const handleCreateBooking = (booking, reqDoc) => {
    setState((prev) => {
      const act = {
        id: `ACT-BK-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'booking',
        title: `Booked ${booking.resourceName} (${booking.startTime}–${booking.endTime})`,
        detail: `Zero-clash slot confirmed; Requisition Slip ${reqDoc.id} generated.`,
      };
      const notif = {
        id: `NOTIF-BK-${Date.now()}`,
        ticketId: booking.id,
        channel: 'Smart Resource Scheduler',
        recipient: booking.bookedBy,
        message: `Booking ${booking.id} confirmed for ${booking.resourceName}. Requisition Slip ${reqDoc.id} ready.`,
        timestamp: new Date().toISOString(),
        type: 'confirmation',
      };
      return {
        ...prev,
        bookings: [booking, ...prev.bookings],
        documents: [reqDoc, ...prev.documents],
        notifications: [notif, ...prev.notifications],
        activityLog: [act, ...prev.activityLog],
        ...applyXpAndStats(prev, 15, { labsManaged: 1 }),
      };
    });
    showToast(`Booked ${booking.resourceName} (+15 XP)`);
  };

  const handleReleaseBooking = (bookingId) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      if (!target) return prev;
      const act = {
        id: `ACT-REL-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'booking',
        title: `Released ${target.resourceName} Early (+20 XP)`,
        detail: `Slot ${target.startTime}–${target.endTime} returned to campus resource pool.`,
      };
      return {
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== bookingId),
        activityLog: [act, ...prev.activityLog],
        ...applyXpAndStats(prev, 20, { labsManaged: 1 }),
      };
    });
    showToast(`Slot released early for peers! +20 Civic Karma XP awarded.`);
  };

  const handleUpdateRule = (ruleId, patch) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
    }));
  };

  const handleClaimQuest = (quest) => {
    setState((prev) => {
      if (prev.userProfile.claimedQuests.includes(quest.id)) return prev;
      const act = {
        id: `ACT-Q-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'quest',
        title: `Quest Completed: ${quest.title}`,
        detail: `Claimed +${quest.xpReward} Civic Karma XP.`,
      };
      const xpUpdated = applyXpAndStats(prev, quest.xpReward);
      return {
        ...prev,
        ...xpUpdated,
        userProfile: {
          ...xpUpdated.userProfile,
          claimedQuests: [...prev.userProfile.claimedQuests, quest.id],
        },
        activityLog: [act, ...prev.activityLog],
      };
    });
    showToast(`Quest claimed! +${quest.xpReward} Civic Karma XP!`);
  };

  const levelInfo = getLevelInfo(state.userProfile.xp);
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex">
      {/* Desktop Sidebar (hidden in Simple View) */}
      {!simpleView && (
        <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/90 bg-[#0b1120]">
        <div className="flex items-center gap-3 border-b border-slate-800/90 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 text-slate-950 shadow-lg shadow-teal-500/20">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-slate-100">
                Campus Innovation
              </span>
              <span className="rounded bg-teal-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Prompt Paradox · Tracks 01–03</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                  active
                    ? 'border border-teal-500/40 bg-teal-500/15 text-teal-200'
                    : 'border border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-teal-400' : 'text-slate-500'}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">{item.label}</div>
                  <div className="text-[10px] text-slate-500 truncate">{item.sub}</div>
                </div>
                {item.id === 'issues' && (
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {state.issues.filter((i) => i.status !== 'Verified').length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar: View As Role Switcher + User XP + Reset Demo */}
        <div className="border-t border-slate-800/90 p-4 space-y-3">
          <div className="rounded-xl border border-amber-500/30 bg-slate-950/80 p-2.5">
            <label className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <UserCheck className="h-3 w-3" />
              View As Role
            </label>
            <select
              value={viewAsRole}
              onChange={(e) => handleChangeViewAsRole(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100 focus:border-teal-500 focus:outline-none"
            >
              {AUTHORITY_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">{state.userProfile.name}</span>
              <span className="inline-flex items-center gap-1 font-mono text-amber-300">
                <Flame className="h-3 w-3" /> {state.userProfile.streakDays}d
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>{levelInfo.level}</span>
              <span className="font-mono font-bold text-teal-300">{state.userProfile.xp} XP</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-teal-500 transition-all"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden bg-slate-950/80 backdrop-blur-sm">
          <div className="w-72 bg-[#0b1120] border-r border-slate-800 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="font-extrabold text-slate-100">Campus Innovation AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-1.5 py-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold ${
                      active
                        ? 'bg-teal-500/15 text-teal-200 border border-teal-500/40'
                        : 'text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                handleResetDemo();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 ${simpleView ? '' : 'lg:pl-72'} flex flex-col min-w-0`}>
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {!simpleView && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}
              <div>
                <h1 className="text-base font-extrabold text-slate-100 sm:text-lg">
                  {simpleView ? '10-Sec Quick Report' : currentNav.label}
                </h1>
                <p className="text-[11px] text-slate-400 truncate max-w-md">
                  {state.institutionName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Live AI Status Badge */}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  aiStatus === 'gemini'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                }`}
              >
                {aiStatus === 'gemini' ? (
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                )}
                {aiStatus === 'gemini' ? 'AI Vision Active' : 'Smart Rule Fallback'}
              </span>

              {/* Simple View / Full Dashboard Toggle */}
              <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSimpleView(true);
                    setActiveTab('submit');
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    simpleView
                      ? 'bg-teal-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Zap className="h-3 w-3" />
                  Simple View
                </button>
                <button
                  type="button"
                  onClick={() => setSimpleView(false)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    !simpleView
                      ? 'bg-slate-800 text-teal-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Full Dashboard
                </button>
              </div>

              {!simpleView && (
                <button
                  type="button"
                  onClick={() => setActiveTab('submit')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Quick Report (10s)
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="no-print flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {simpleView ? (
            <div className="space-y-6">
              <SubmitIssueView
                state={state}
                simpleView={true}
                prefillScenario={prefillScenario}
                onClearPrefill={() => setPrefillScenario(null)}
                onCreateIssue={handleCreateIssue}
                onUpvoteDuplicate={handleUpvoteDuplicate}
                onUpdateInstitution={handleUpdateInstitution}
                onAiStatusUpdate={setAiStatus}
                onNotify={showToast}
                onNavigate={(tab) => {
                  setSimpleView(false);
                  setActiveTab(tab);
                }}
              />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewDashboard
                  state={state}
                  onSimulateSla={handleSimulateSla}
                  onLaunchScenario={handleLaunchScenario}
                  onNavigate={setActiveTab}
                  lastSimMessage={lastSimMessage}
                />
              )}

              {activeTab === 'submit' && (
                <SubmitIssueView
                  state={state}
                  simpleView={false}
                  prefillScenario={prefillScenario}
                  onClearPrefill={() => setPrefillScenario(null)}
                  onCreateIssue={handleCreateIssue}
                  onUpvoteDuplicate={handleUpvoteDuplicate}
                  onUpdateInstitution={handleUpdateInstitution}
                  onAiStatusUpdate={setAiStatus}
                  onNotify={showToast}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'issues' && (
                <IssuesBoardView
                  state={state}
                  viewAsRole={viewAsRole}
                  onChangeViewAsRole={handleChangeViewAsRole}
                  onUpdateStatus={handleUpdateIssueStatus}
                  onVerifyFix={handleVerifyFix}
                  onEscalateNow={handleEscalateIssueNow}
                  onUpvoteIssue={handleUpvoteIssue}
                  onOpenDocument={setModalDoc}
                />
              )}

              {activeTab === 'resources' && (
                <ResourcesView
                  state={state}
                  onCreateBooking={handleCreateBooking}
                  onReleaseBooking={handleReleaseBooking}
                  onOpenDocument={setModalDoc}
                />
              )}

              {activeTab === 'automation' && (
                <AutomationLabView
                  state={state}
                  onUpdateRule={handleUpdateRule}
                  onOpenDocument={setModalDoc}
                />
              )}

              {activeTab === 'leaderboard' && (
                <LeaderboardView state={state} onClaimQuest={handleClaimQuest} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Document Print / Export Modal */}
      <DocumentPreviewModal
        doc={modalDoc}
        institutionName={state.institutionName}
        onUpdateInstitution={handleUpdateInstitution}
        onClose={() => setModalDoc(null)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-teal-500/45 bg-slate-900 px-4 py-3 text-xs font-semibold text-teal-200 shadow-2xl">
          <Sparkles className="h-4 w-4 text-teal-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
