import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Building2,
  ClipboardList,
  Command,
  Cpu,
  Flame,
  Gift,
  LayoutDashboard,
  Layers,
  Menu,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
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
  getSlaRemainingInfo,
  simulateSlaAdvance,
  upgradeSafetyTickets,
} from './lib/agentEngine.js';
import { getNextUnlockedOrTarget } from './lib/rewardsCatalog.js';
import OverviewDashboard from './components/OverviewDashboard.jsx';
import SubmitIssueView from './components/SubmitIssueView.jsx';
import IssuesBoardView from './components/IssuesBoardView.jsx';
import ResourcesView from './components/ResourcesView.jsx';
import AutomationLabView from './components/AutomationLabView.jsx';
import LeaderboardView from './components/LeaderboardView.jsx';
import DocumentPreviewModal from './components/DocumentPreviewModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import ToastStack, { CelebrationBurst } from './components/ToastStack.jsx';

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

    if ((nextState.seedRevision || 1) < 2) {
      const existingIds = new Set(nextState.issues.map((i) => i.id));
      const newSeedIssues = freshSeed.issues.filter((i) => !existingIds.has(i.id));
      nextState = {
        ...nextState,
        seedRevision: 2,
        issues: [...nextState.issues, ...newSeedIssues],
      };
    }

    const defaultSafetyRule = DEFAULT_RULES[0];
    const defaultHostelRule = DEFAULT_RULES.find((r) => r.id === 'RULE-006');
    const syncedRules = nextState.rules.map((r) => {
      if (r.id === 'RULE-001') {
        const mergedKeywords = Array.from(
          new Set([...(r.keywords || []), ...defaultSafetyRule.keywords])
        );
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

    const { updatedIssues } = upgradeSafetyTickets(nextState.issues, syncedRules);
    const existingProfile = nextState.userProfile || freshSeed.userProfile;

    return {
      ...nextState,
      claimedRewards: Array.isArray(nextState.claimedRewards) ? nextState.claimedRewards : [],
      userProfile: {
        ...freshSeed.userProfile,
        ...existingProfile,
        spamStrikes: Number.isFinite(existingProfile.spamStrikes) ? existingProfile.spamStrikes : 0,
        trustScore: Number.isFinite(existingProfile.trustScore) ? existingProfile.trustScore : 100,
        merchFrozen: Boolean(existingProfile.merchFrozen),
        pendingReviewXp: Number.isFinite(existingProfile.pendingReviewXp)
          ? existingProfile.pendingReviewXp
          : 0,
        lastSubmittedAt: Number.isFinite(existingProfile.lastSubmittedAt)
          ? existingProfile.lastSubmittedAt
          : 0,
        recentSubmissionTimes: Array.isArray(existingProfile.recentSubmissionTimes)
          ? existingProfile.recentSubmissionTimes
          : [],
      },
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

function getRoleAccent(roleId) {
  if (roleId === 'student') {
    return {
      dot: 'bg-emerald-400',
      border: 'border-emerald-500/35',
      text: 'text-emerald-300',
      strip: 'from-emerald-500 via-cyan-500 to-indigo-500',
    };
  }
  if (roleId === 'Chief Proctor') {
    return {
      dot: 'bg-rose-400',
      border: 'border-rose-500/40',
      text: 'text-rose-300',
      strip: 'from-rose-500 via-amber-500 to-rose-500',
    };
  }
  if (roleId === 'Hostel Warden' || roleId === 'Mess Committee Lead') {
    return {
      dot: 'bg-amber-400',
      border: 'border-amber-500/40',
      text: 'text-amber-300',
      strip: 'from-amber-500 via-orange-500 to-amber-400',
    };
  }
  if (roleId === 'Dean Student Welfare' || roleId === 'all_authorities') {
    return {
      dot: 'bg-indigo-400',
      border: 'border-indigo-500/40',
      text: 'text-indigo-300',
      strip: 'from-indigo-500 via-cyan-500 to-indigo-500',
    };
  }
  return {
    dot: 'bg-cyan-400',
    border: 'border-cyan-500/40',
    text: 'text-cyan-300',
    strip: 'from-cyan-500 via-emerald-500 to-cyan-500',
  };
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('overview');
  const [rewardsSubTab, setRewardsSubTab] = useState('quests');
  const [viewAsRole, setViewAsRole] = useState('student');
  const [simpleView, setSimpleView] = useState(false);
  const [aiStatus, setAiStatus] = useState('deterministic');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [prefillScenario, setPrefillScenario] = useState(null);
  const [focusedIssueId, setFocusedIssueId] = useState(null);
  const [boardPresetFilter, setBoardPresetFilter] = useState(null);
  const [modalDoc, setModalDoc] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [lastSimMessage, setLastSimMessage] = useState('');

  useEffect(() => {
    checkAiEngineStatus().then((status) => {
      setAiStatus(status?.mode === 'gemini' ? 'gemini' : 'deterministic');
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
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

  const showToast = useCallback((message, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const triggerCelebration = useCallback(() => {
    setCelebrationKey((k) => k + 1);
  }, []);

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
    setRewardsSubTab('quests');
    setBoardPresetFilter(null);
    setFocusedIssueId(null);
    setLastSimMessage('');
    setModalDoc(null);
    setConfirmReset(false);
    showToast('Demo Data Reset — 14 campus tickets & schedules restored.', 'success');
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    handleResetDemo();
  };

  const handleChangeViewAsRole = (nextRole) => {
    setViewAsRole(nextRole);
    if (nextRole !== 'student') {
      setSimpleView(false);
      setActiveTab('issues');
      const roleLabel = AUTHORITY_ROLES.find((r) => r.id === nextRole)?.label || nextRole;
      showToast(`Authority Portal: Viewing as ${roleLabel}`);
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

  const handleOpenTicket = (ticketId) => {
    setSimpleView(false);
    setFocusedIssueId(ticketId);
    setActiveTab('issues');
  };

  const handleNavigateWithPreset = (tab, preset = null) => {
    if (tab === 'issues' && preset) {
      setBoardPresetFilter(preset);
    } else if (tab === 'issues') {
      setBoardPresetFilter(null);
    }
    setSimpleView(false);
    setActiveTab(tab);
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
      awardedXp: 20,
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
    const nowMs = Date.now();

    setState((prev) => {
      const xpApplied = applyXpAndStats(prev, 20, { submitted: 1, messSubmitted: isMess });
      const recent = (prev.userProfile.recentSubmissionTimes || []).filter(
        (ts) => nowMs - ts < 60000
      );
      return {
        ...prev,
        issues: [newIssue, ...prev.issues],
        notifications: [...triageResult.notifications, ...prev.notifications],
        documents: [triageResult.document, ...prev.documents],
        activityLog: [actEntry, ...prev.activityLog],
        ...xpApplied,
        userProfile: {
          ...xpApplied.userProfile,
          lastSubmittedAt: nowMs,
          recentSubmissionTimes: [...recent, nowMs],
        },
      };
    });

    showToast(
      `Ticket ${newIssue.id} dispatched to ${newIssue.assignedRole} (+20 XP)`,
      'success'
    );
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
    triggerCelebration();
    showToast(`Merged & upvoted ${issueId}! +25 Civic Karma XP awarded.`, 'success');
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
    showToast(`${issueId} marked ${newStatus}`, newStatus === 'Resolved' ? 'success' : 'info');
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
    triggerCelebration();
    showToast(`Fix Verified (+30 XP) — ${issueId} closed!`, 'success');
  };

  const handleEscalateIssueNow = (issueId) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (
        !target ||
        target.status === 'Resolved' ||
        target.status === 'Verified' ||
        target.status === 'Cancelled'
      )
        return prev;
      const { updatedIssue, memo, notif, act } = escalateSingleIssue(target, prev.institutionName);
      showToast(
        `Escalated ${issueId} to ${updatedIssue.assignedRole} — Memo ${memo.id} issued`,
        'warn'
      );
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

  const handleCancelIssue = (issueId, { reason, remark, cancelledBy }) => {
    const isFakeFlag = reason === 'Fake / Spam Report';
    let toastMsg = `Ticket ${issueId} cancelled by ${cancelledBy}`;
    let toastTone = 'info';

    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target || target.status === 'Verified' || target.status === 'Cancelled') return prev;

      const updatedIssues = prev.issues.map((i) =>
        i.id === issueId
          ? {
              ...i,
              status: 'Cancelled',
              cancelledBy,
              cancelledAt: new Date().toISOString(),
              cancelReason: reason,
              cancelNote: remark || '',
              isFakeFlag,
            }
          : i
      );

      let nextUserProfile = { ...prev.userProfile };
      let nextLeaderboard = prev.leaderboard;
      let strikeText = '';

      if (isFakeFlag) {
        const matchesDemoStudent =
          target.reporterName === prev.userProfile.name || !target.isDemo;
        const clawbackAmount = matchesDemoStudent
          ? Math.min(prev.userProfile.xp, target.awardedXp || 20)
          : 0;
        const nextStrikes = matchesDemoStudent
          ? (prev.userProfile.spamStrikes || 0) + 1
          : prev.userProfile.spamStrikes || 0;
        const nextTrust = matchesDemoStudent
          ? Math.max(0, (prev.userProfile.trustScore ?? 100) - 25)
          : prev.userProfile.trustScore ?? 100;
        const merchFrozen = nextStrikes >= 3 || nextTrust < 50;

        nextUserProfile = {
          ...nextUserProfile,
          xp: Math.max(0, prev.userProfile.xp - clawbackAmount),
          spamStrikes: nextStrikes,
          trustScore: nextTrust,
          merchFrozen,
        };

        if (clawbackAmount > 0) {
          nextLeaderboard = prev.leaderboard.map((team) =>
            team.name === prev.userProfile.hostel
              ? { ...team, xp: Math.max(0, team.xp - clawbackAmount) }
              : team
          );
        }

        strikeText = matchesDemoStudent
          ? ` (-${clawbackAmount} XP, Strike ${nextStrikes}/3${merchFrozen ? ', MERCH FROZEN' : ''})`
          : ' (Reporter flagged for fake spam)';
        toastMsg = `Cancelled ${issueId} · Fake/Spam${strikeText}`;
        toastTone = 'warn';
      }

      const act = {
        id: `ACT-CXL-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'status',
        title: `Cancelled ${issueId} by ${cancelledBy} — Reason: ${reason}${strikeText}`,
        detail: remark ? `Authority remark: ${remark}` : `SLA timer stopped upon cancellation.`,
      };

      return {
        ...prev,
        issues: updatedIssues,
        userProfile: nextUserProfile,
        leaderboard: nextLeaderboard,
        activityLog: [act, ...prev.activityLog],
      };
    });

    showToast(toastMsg, toastTone);
  };

  const handleSimulateSla = (hours) => {
    setState((prev) => {
      const sim = simulateSlaAdvance(prev.issues, hours, prev.institutionName);
      const summaryMsg =
        sim.newlyEscalated.length > 0
          ? `SLA Advanced +${hours}h — ${sim.newlyEscalated.length} ticket(s) escalated (${sim.newlyEscalated.join(', ')})`
          : `SLA Advanced +${hours}h — deadlines shifted; all active tickets within threshold.`;
      setLastSimMessage(summaryMsg);
      showToast(summaryMsg, sim.newlyEscalated.length > 0 ? 'warn' : 'info');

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
    triggerCelebration();
    showToast(`Booking Confirmed — ${booking.resourceName} (+15 XP)`, 'success');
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
    triggerCelebration();
    showToast(`Slot Released (+20 XP) — returned to campus pool!`, 'success');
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
    triggerCelebration();
    showToast(`Quest Claimed! +${quest.xpReward} Civic Karma XP unlocked.`, 'success');
  };

  const handleClaimReward = (voucher) => {
    if (state.userProfile.merchFrozen) {
      showToast('Redemption frozen due to fake report strikes.', 'warn');
      return;
    }
    setState((prev) => {
      if (prev.userProfile.merchFrozen) return prev;
      const existing = Array.isArray(prev.claimedRewards) ? prev.claimedRewards : [];
      if (existing.some((c) => c.rewardId === voucher.rewardId)) return prev;
      const act = {
        id: `ACT-RW-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'quest',
        title: `Merch Claimed: ${voucher.title}`,
        detail: `Pickup code ${voucher.code} issued for SAC Desk (${voucher.color} · ${voucher.size}). Lifetime XP unchanged.`,
      };
      return {
        ...prev,
        claimedRewards: [voucher, ...existing],
        activityLog: [act, ...prev.activityLog],
      };
    });
    triggerCelebration();
    showToast(`Claimed! Pickup code ${voucher.code}`, 'success');
  };

  const handleOpenRewardsSubTab = (sub = 'store') => {
    setSimpleView(false);
    setRewardsSubTab(sub);
    setActiveTab('leaderboard');
  };

  const levelInfo = getLevelInfo(state.userProfile.xp);
  const rewardSummary = getNextUnlockedOrTarget(state.userProfile.xp, state.claimedRewards || []);
  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const roleAccent = getRoleAccent(viewAsRole);
  const activeRoleLabel = AUTHORITY_ROLES.find((r) => r.id === viewAsRole)?.label || viewAsRole;

  const { activeUnverifiedCount, hasBreachedP1 } = useMemo(() => {
    const unverified = state.issues.filter(
      (i) => i.status !== 'Verified' && i.status !== 'Cancelled'
    );
    const breachedP1 = state.issues.some(
      (i) =>
        i.priority === 'P1' &&
        i.status !== 'Resolved' &&
        i.status !== 'Verified' &&
        i.status !== 'Cancelled' &&
        getSlaRemainingInfo(i.slaDeadline, i.status).breached
    );
    return { activeUnverifiedCount: unverified.length, hasBreachedP1: breachedP1 };
  }, [state.issues]);

  return (
    <div className="telemetry-canvas min-h-screen text-slate-100 flex">
      {/* Desktop Sidebar */}
      {!simpleView && (
        <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/[0.075] bg-[#090F1D]/92 backdrop-blur-xl z-30">
          {/* Brand Header */}
          <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/20 via-cyan-400/15 to-indigo-500/20 shadow-[0_0_20px_-4px_rgba(16,185,129,0.4)]">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-emerald-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-extrabold tracking-tight text-white truncate">
                  Campus Innovation
                </span>
                <span className="rounded border border-cyan-400/35 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">Prompt Paradox · Tracks 01–03</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1 p-3.5 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'issues') setBoardPresetFilter(null);
                    setActiveTab(item.id);
                  }}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                    active
                      ? 'bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-transparent border border-emerald-500/30 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                      : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-emerald-400 to-cyan-400 shadow-[0_0_10px_rgba(16,185,129,0.85)]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-500 truncate">{item.sub}</div>
                  </div>
                  {item.id === 'issues' && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        hasBreachedP1
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                          : 'bg-white/[0.06] text-slate-300 border border-white/10'
                      }`}
                    >
                      {activeUnverifiedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Sidebar: View As Role + Student Profile + Confirmed Reset */}
          <div className="border-t border-white/[0.07] p-3.5 space-y-2.5">
            <div
              className={`rounded-xl border ${roleAccent.border} bg-[#080D18]/90 p-2.5 transition-colors`}
            >
              <label className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${roleAccent.dot}`} />
                  VIEW AS ROLE
                </span>
                <UserCheck className={`h-3 w-3 ${roleAccent.text}`} />
              </label>
              <select
                value={viewAsRole}
                onChange={(e) => handleChangeViewAsRole(e.target.value)}
                className={`w-full rounded-lg border border-white/10 bg-[#0D1526] px-2.5 py-1.5 text-xs font-semibold ${roleAccent.text} focus:outline-none`}
              >
                {AUTHORITY_ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#090F1D] text-slate-100">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/90 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-100 truncate">{state.userProfile.name}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  <Flame className="h-3 w-3" /> {state.userProfile.streakDays}d
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                  {levelInfo.level}
                </span>
                <span className="font-mono font-bold text-cyan-300">{state.userProfile.xp} XP</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-400 transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>

              {/* Reporter Trust & Integrity Badge */}
              <div className="mt-2 flex items-center justify-between gap-1 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2 py-1 text-[10px]">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                  <ShieldCheck
                    className={`h-3 w-3 ${
                      state.userProfile.merchFrozen
                        ? 'text-rose-400'
                        : (state.userProfile.spamStrikes || 0) > 0
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                    }`}
                  />
                  Trust:{' '}
                  <span className="font-mono font-bold text-slate-100">
                    {state.userProfile.trustScore ?? 100}%
                  </span>
                </span>
                {state.userProfile.merchFrozen ? (
                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-rose-300 border border-rose-500/40">
                    MERCH FROZEN
                  </span>
                ) : (
                  <span
                    className={`font-mono font-semibold ${
                      (state.userProfile.spamStrikes || 0) > 0 ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    Strikes: {state.userProfile.spamStrikes || 0}/3
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleOpenRewardsSubTab('store')}
                className={`mt-2.5 flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  rewardSummary.claimableCount > 0
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 shadow-[0_0_16px_-6px_rgba(16,185,129,0.65)]'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Gift className="h-3 w-3 shrink-0 text-emerald-400" />
                  <span className="truncate">
                    {rewardSummary.claimableCount > 0
                      ? `${rewardSummary.claimableCount} Free Reward${
                          rewardSummary.claimableCount === 1 ? '' : 's'
                        } Ready`
                      : rewardSummary.nextReward
                      ? `Next Merch: ${rewardSummary.nextReward.title.replace('Campus Innovation ', '')} · ${rewardSummary.xpRemaining} XP left`
                      : 'All Merch Unlocked'}
                  </span>
                </span>
                <span className="ml-1 shrink-0">&rarr;</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetClick}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                confirmReset
                  ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? 'Click again to confirm reset' : 'Reset Demo Data'}
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden bg-black/75 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#090F1D] border-r border-white/10 p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-extrabold text-white">Campus Innovation AI</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-1.5 py-4 overflow-y-auto">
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
                        ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-500/35'
                        : 'text-slate-400 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}

              <div className="mt-4 rounded-xl border border-white/10 bg-[#080D18] p-2.5">
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  View As Role
                </label>
                <select
                  value={viewAsRole}
                  onChange={(e) => {
                    handleChangeViewAsRole(e.target.value);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#0D1526] px-2 py-1.5 text-xs text-slate-100"
                >
                  {AUTHORITY_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                handleResetDemo();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`flex-1 ${simpleView ? '' : 'lg:pl-72'} flex flex-col min-w-0`}>
        {/* Authority Mode Accent Strip */}
        {viewAsRole !== 'student' && (
          <div className="no-print sticky top-0 z-40">
            <div className={`h-1 w-full bg-gradient-to-r ${roleAccent.strip}`} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0B1222]/95 px-4 py-1.5 text-[11px] backdrop-blur-md sm:px-6">
              <div className="flex items-center gap-2">
                <ShieldAlert className={`h-3.5 w-3.5 ${roleAccent.text}`} />
                <span className="font-semibold text-slate-300">Authority Mode Active:</span>
                <span className={`font-bold ${roleAccent.text}`}>{activeRoleLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => handleChangeViewAsRole('student')}
                className="font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Return to Student View &rarr;
              </button>
            </div>
          </div>
        )}

        {/* Sticky Glass Top Bar */}
        <header className="no-print sticky top-0 z-30 border-b border-white/[0.075] bg-[#060A13]/82 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {!simpleView && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300"
                  aria-label="Open menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                    {simpleView ? '10-Sec Quick Report' : currentNav.label}
                  </h1>
                  <span className="hidden md:inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-300 truncate max-w-[280px]">
                    {state.institutionName}
                  </span>
                </div>
                <p className="md:hidden text-[11px] text-slate-400 truncate max-w-xs">
                  {state.institutionName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Cmd + K Search Pill */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-400 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-slate-200"
                title="Open Quick Command Palette (Cmd+K)"
              >
                <Search className="h-3.5 w-3.5 text-cyan-400" />
                <span>Command</span>
                <kbd className="inline-flex items-center gap-0.5 rounded border border-white/10 bg-[#060A13] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {/* Live Telemetry Engine Status Pill */}
              <span
                title={
                  aiStatus === 'gemini'
                    ? 'Connected to Gemini Multimodal Flash Vision & Triage API'
                    : 'Zero-failure deterministic IF/THEN rule engine active (offline/fallback safe)'
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                  aiStatus === 'gemini'
                    ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span
                  className={`live-dot h-2 w-2 rounded-full ${
                    aiStatus === 'gemini' ? 'bg-emerald-400 text-emerald-400' : 'bg-amber-400 text-amber-400'
                  }`}
                />
                {aiStatus === 'gemini' ? 'AI Vision Active' : 'Smart Rule Fallback'}
              </span>

              {/* Simple View / Full Dashboard Segmented Pill */}
              <div className="inline-flex rounded-xl border border-white/10 bg-[#080D18] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSimpleView(true);
                    setActiveTab('submit');
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold transition ${
                    simpleView
                      ? 'bg-emerald-500 text-slate-950 shadow'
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
                      ? 'bg-white/[0.1] text-emerald-300 shadow'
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
                  className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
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
                  onNavigate={handleNavigateWithPreset}
                  onOpenTicket={handleOpenTicket}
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
                  presetFilter={boardPresetFilter}
                  onClearPresetFilter={() => setBoardPresetFilter(null)}
                  focusedIssueId={focusedIssueId}
                  onClearFocusedIssue={() => setFocusedIssueId(null)}
                  onUpdateStatus={handleUpdateIssueStatus}
                  onVerifyFix={handleVerifyFix}
                  onEscalateNow={handleEscalateIssueNow}
                  onCancelIssue={handleCancelIssue}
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
                <LeaderboardView
                  state={state}
                  subTab={rewardsSubTab}
                  onChangeSubTab={setRewardsSubTab}
                  onClaimQuest={handleClaimQuest}
                  onClaimReward={handleClaimReward}
                  onNotify={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Cmd + K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        issues={state.issues}
        onNavigate={(tab) => handleNavigateWithPreset(tab)}
        onOpenRewards={handleOpenRewardsSubTab}
        onChangeRole={handleChangeViewAsRole}
        onSelectTicket={handleOpenTicket}
        onSimulateSla={handleSimulateSla}
        onLaunchScenario={handleLaunchScenario}
        onResetDemo={handleResetDemo}
      />

      {/* Document Print / Export Modal */}
      <DocumentPreviewModal
        doc={modalDoc}
        institutionName={state.institutionName}
        onUpdateInstitution={handleUpdateInstitution}
        onNotify={showToast}
        onClose={() => setModalDoc(null)}
      />

      {/* Celebration Burst & Toast Notification Stack */}
      <CelebrationBurst burstKey={celebrationKey} />
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
