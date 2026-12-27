import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  Ban,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  LayoutGrid,
  Mail,
  Search,
  ShieldAlert,
  Sparkles,
  Table2,
  ThumbsUp,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  AUTHORITY_ROLES,
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  buildIssueGmailHref,
  buildIssueMailtoHref,
  generateFormalDocument,
  getAuthorityEmail,
  getSlaRemainingInfo,
  getZoneCoAlerts,
  sortIssuesByPriority,
} from '../lib/agentEngine.js';
import {
  CategoryBadge,
  DemoBadge,
  EngineModePill,
  PriorityBadge,
  StatusBadge,
} from './StatusBadges.jsx';

export default function IssuesBoardView({
  state,
  viewAsRole = 'student',
  onChangeViewAsRole,
  presetFilter = null,
  onClearPresetFilter,
  focusedIssueId = null,
  onClearFocusedIssue,
  onUpdateStatus,
  onVerifyFix,
  onEscalateNow,
  onCancelIssue,
  onUpvoteIssue,
  onOpenDocument,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('priority');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('Fake / Spam Report');
  const [cancelNote, setCancelNote] = useState('');

  useEffect(() => {
    if (presetFilter) {
      setCategoryFilter(presetFilter.category || 'All');
      setPriorityFilter(presetFilter.priority || 'All');
      setStatusFilter(presetFilter.status || 'All');
      onClearPresetFilter?.();
    }
  }, [presetFilter, onClearPresetFilter]);

  useEffect(() => {
    if (focusedIssueId) {
      setSelectedIssueId(focusedIssueId);
      onClearFocusedIssue?.();
    }
  }, [focusedIssueId, onClearFocusedIssue]);

  const isAuthorityMode = viewAsRole !== 'student';

  const getEffectiveCcRoles = (issue) => {
    if (Array.isArray(issue.ccRoles) && issue.ccRoles.length > 0) {
      return issue.ccRoles;
    }
    return getZoneCoAlerts({
      title: issue.title,
      description: issue.description,
      location: issue.location,
      category: issue.category,
      priority: issue.priority,
    }).ccRoles;
  };

  const authorityScopedIssues = useMemo(() => {
    if (viewAsRole === 'student' || viewAsRole === 'all_authorities') {
      return state.issues;
    }
    return state.issues.filter((issue) => {
      if (issue.assignedRole === viewAsRole) return true;
      const cc = getEffectiveCcRoles(issue);
      return cc.includes(viewAsRole);
    });
  }, [state.issues, viewAsRole]);

  const authorityStats = useMemo(() => {
    const active = authorityScopedIssues.filter(
      (i) => i.status !== 'Resolved' && i.status !== 'Verified' && i.status !== 'Cancelled'
    );
    const p1OrZone = active.filter(
      (i) => i.priority === 'P1' || getEffectiveCcRoles(i).includes(viewAsRole)
    );
    const breached = active.filter(
      (i) => getSlaRemainingInfo(i.slaDeadline, i.status).breached
    );
    return {
      assignedTotal: authorityScopedIssues.filter((i) => i.status !== 'Cancelled').length,
      criticalOrZone: p1OrZone.length,
      breached: breached.length,
      pendingAction: active.length,
    };
  }, [authorityScopedIssues, viewAsRole]);

  const filteredIssues = useMemo(() => {
    const base = authorityScopedIssues.filter((issue) => {
      if (categoryFilter !== 'All' && issue.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && issue.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && issue.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${issue.id} ${issue.title} ${issue.location} ${issue.department} ${issue.assignedRole}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      return [...base].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    if (sortBy === 'upvotes') {
      return [...base].sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
    }
    return sortIssuesByPriority(base);
  }, [authorityScopedIssues, categoryFilter, priorityFilter, statusFilter, searchQuery, sortBy]);

  const selectedIssue = useMemo(
    () => state.issues.find((i) => i.id === selectedIssueId) || null,
    [state.issues, selectedIssueId]
  );

  const [emailOverride, setEmailOverride] = useState('');

  useEffect(() => {
    if (selectedIssue) {
      setEmailOverride(getAuthorityEmail(selectedIssue.assignedRole, selectedIssue.category));
    }
  }, [selectedIssue?.id, selectedIssue?.assignedRole, selectedIssue?.category]);

  const handleGenerateDocForIssue = (issue) => {
    const docType = issue.status === 'Escalated' ? 'ESCALATION_MEMO' : 'COMPLAINT_LETTER';
    const doc = generateFormalDocument({
      docType,
      institutionName: state.institutionName,
      ticketId: issue.id,
      title: issue.title,
      summary: issue.summary || issue.description,
      location: issue.location,
      category: issue.category,
      priority: issue.priority,
      ruleMatched: issue.ruleMatched ? `${issue.ruleMatched.id} (${issue.ruleMatched.name})` : 'RULE-AUTO',
      toAuthority: issue.assignedRole,
      department: issue.department,
      escalationChain: issue.escalationChain || [],
      slaDeadline: issue.slaDeadline,
      reporterName: issue.reporterName,
      reporterMeta: [issue.reporterBranch, issue.reporterHostel].filter(Boolean).join(', '),
      photoDataUrl: issue.photoDataUrl || '',
      visibleEvidenceSummary: issue.visibleEvidenceSummary || '',
    });
    onOpenDocument(doc);
  };

  const openCancelModal = (issue) => {
    setCancelReason('Fake / Spam Report');
    setCancelNote('');
    setCancelTarget(issue);
  };

  const handleConfirmCancel = (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const roleLabel =
      viewAsRole === 'all_authorities'
        ? 'Authority Operations Desk'
        : AUTHORITY_ROLES.find((r) => r.id === viewAsRole)?.label || viewAsRole;
    onCancelIssue?.(cancelTarget.id, {
      reason: cancelReason,
      remark: cancelNote.trim(),
      cancelledBy: roleLabel,
    });
    setCancelTarget(null);
  };

  const priorityEdgeColor = {
    P1: 'bg-rose-500',
    P2: 'bg-amber-400',
    P3: 'bg-cyan-400',
    P4: 'bg-slate-500',
  };

  return (
    <div className="space-y-5">
      {/* Executive Authority Action Dashboard Banner */}
      {isAuthorityMode && (
        <div className="glass-card rounded-2xl border-amber-500/35 bg-gradient-to-r from-[#0D1526]/95 via-[#111C33]/90 to-amber-950/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Authority Action Dashboard
                </span>
                <h2 className="mt-1 text-base font-extrabold text-white">
                  Authority Portal — Viewing as{' '}
                  <span className="text-cyan-300">
                    {AUTHORITY_ROLES.find((r) => r.id === viewAsRole)?.label || viewAsRole}
                  </span>
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeViewAsRole?.('student')}
              className="btn-ghost rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              Switch back to Student View
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.07] bg-[#080D18]/80 p-3">
              <span className="text-[11px] text-slate-400">Assigned to Me</span>
              <p className="mt-1 text-xl font-extrabold text-white tabular-nums">
                {authorityStats.assignedTotal}
              </p>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
              <span className="text-[11px] text-rose-200">Critical P1 / Zone Alerts</span>
              <p className="mt-1 text-xl font-extrabold text-rose-300 tabular-nums">
                {authorityStats.criticalOrZone}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <span className="text-[11px] text-amber-200">SLA Breached</span>
              <p className="mt-1 text-xl font-extrabold text-amber-300 tabular-nums">
                {authorityStats.breached}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <span className="text-[11px] text-emerald-200">Pending Action</span>
              <p className="mt-1 text-xl font-extrabold text-emerald-300 tabular-nums">
                {authorityStats.pendingAction}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Filter, Role Switcher, Sort & Cards/Table View Bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket ID, issue, location, or authority..."
              className="inset-control w-full rounded-xl py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inset-control inline-flex items-center gap-1.5 rounded-xl border-amber-500/30 px-2.5 py-1.5">
              <UserCheck className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-[11px] font-semibold text-slate-400">View As:</span>
              <select
                value={viewAsRole}
                onChange={(e) => onChangeViewAsRole?.(e.target.value)}
                className="bg-transparent text-xs font-semibold text-amber-200 focus:outline-none"
              >
                {AUTHORITY_ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#090F1D] text-slate-100">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <Filter className="h-4 w-4 text-slate-500 hidden sm:block" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="inset-control rounded-xl px-2.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#090F1D]">
                  {c}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="inset-control rounded-xl px-2.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-[#090F1D]">
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="inset-control rounded-xl px-2.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s} className="bg-[#090F1D]">
                  {s}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="inset-control rounded-xl border-cyan-500/35 px-2.5 py-2 text-xs font-semibold text-cyan-300 focus:border-cyan-400 focus:outline-none"
            >
              <option value="priority" className="bg-[#090F1D]">
                Priority &amp; Urgency (Default)
              </option>
              <option value="newest" className="bg-[#090F1D]">
                Newest First
              </option>
              <option value="upvotes" className="bg-[#090F1D]">
                Most Upvoted
              </option>
            </select>

            {/* Cards / Compact Table Toggle */}
            <div className="inset-control inline-flex rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'cards'
                    ? 'bg-white/[0.1] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Card View"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'table'
                    ? 'bg-white/[0.1] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Compact Table View"
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cards View */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredIssues.map((issue) => {
            const sla = getSlaRemainingInfo(issue.slaDeadline, issue.status);
            const ccRoles = getEffectiveCcRoles(issue);
            const isZoneAlertCc =
              isAuthorityMode &&
              viewAsRole !== 'all_authorities' &&
              issue.assignedRole !== viewAsRole &&
              ccRoles.includes(viewAsRole);
            const isClosed =
              issue.status === 'Resolved' ||
              issue.status === 'Verified' ||
              issue.status === 'Cancelled';
            const isCancelled = issue.status === 'Cancelled';
            const edgeCls = isCancelled ? 'bg-rose-900/80' : priorityEdgeColor[issue.priority] || 'bg-slate-500';

            return (
              <div
                key={issue.id}
                onClick={() => setSelectedIssueId(issue.id)}
                className={`glass-card glass-card-hover group relative cursor-pointer overflow-hidden rounded-2xl p-4 pl-5 ${
                  isCancelled
                    ? 'opacity-80 border-rose-500/20'
                    : isZoneAlertCc || (issue.priority === 'P1' && !isClosed)
                    ? 'border-rose-500/35'
                    : ''
                }`}
              >
                {/* 4px Left Priority Edge Bar */}
                <span
                  className={`absolute left-0 top-0 bottom-0 w-1 ${edgeCls} ${
                    issue.priority === 'P1' && sla.breached && !isClosed ? 'animate-pulse' : ''
                  }`}
                  aria-hidden="true"
                />

                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-cyan-300">{issue.id}</span>
                    <PriorityBadge priority={issue.priority} />
                    <CategoryBadge category={issue.category} />
                    {issue.isDemo && <DemoBadge />}
                    {issue.triageMs && (
                      <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#080D18] px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                        <Zap className="h-2.5 w-2.5" />
                        {issue.triageMs}ms
                      </span>
                    )}
                  </div>
                  <StatusBadge status={issue.status} />
                </div>

                {isZoneAlertCc && !isCancelled && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-rose-500/45 bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                    <AlertOctagon className="h-3 w-3" />
                    URGENT ZONE ALERT (CC)
                  </div>
                )}

                {isCancelled && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/35 px-2.5 py-1 text-[11px] text-rose-200">
                    <Ban className="h-3 w-3 text-rose-400 shrink-0" />
                    <span>
                      Cancelled by <strong>{issue.cancelledBy || 'Authority'}</strong> ·{' '}
                      {issue.cancelReason}
                    </span>
                    {issue.isFakeFlag && (
                      <span className="ml-auto rounded border border-rose-500/45 bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                        Fake / Spam · XP Revoked
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-2.5 flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
                      {issue.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {issue.summary || issue.description}
                    </p>
                  </div>
                  {issue.photoDataUrl && (
                    <img
                      src={issue.photoDataUrl}
                      alt="Issue evidence thumbnail"
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
                    />
                  )}
                </div>

                {/* Location & Owner Row */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    Location: <strong className="text-slate-200">{issue.location}</strong>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span>
                      Owner: <strong className="text-slate-200">{issue.assignedRole}</strong>
                    </span>
                    {issue.ruleMatched?.id && (
                      <span className="rounded bg-indigo-500/15 border border-indigo-500/25 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                        {issue.ruleMatched.id}
                      </span>
                    )}
                  </div>
                </div>

                {/* Visual SLA Health Progress Bar */}
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">SLA ({issue.slaHours}h target)</span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        sla.breached
                          ? 'text-rose-400'
                          : isClosed
                          ? 'text-emerald-400'
                          : sla.hoursLeft <= 4
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {sla.label}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        sla.breached
                          ? 'bg-rose-500 w-full animate-pulse'
                          : isClosed
                          ? 'bg-emerald-500'
                          : sla.hoursLeft <= 4
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: sla.breached ? '100%' : `${sla.percentRemaining}%` }}
                    />
                  </div>
                </div>

                {/* Authority Actions Bar */}
                {isAuthorityMode && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.07] pt-2.5">
                    {(issue.status === 'Open' || issue.status === 'Escalated') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(issue.id, 'In Progress');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                      >
                        <Clock className="h-3 w-3" />
                        Acknowledge / In Progress
                      </button>
                    )}
                    {!isClosed && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateStatus(issue.id, 'Resolved');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark Resolved
                      </button>
                    )}
                    {!isClosed && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEscalateNow?.(issue.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        <ShieldAlert className="h-3 w-3" />
                        Escalate Now
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenerateDocForIssue(issue);
                      }}
                      className="btn-ghost inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium"
                    >
                      <FileText className="h-3 w-3 text-cyan-400" />
                      Open Memo
                    </button>
                    {issue.status !== 'Verified' && issue.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCancelModal(issue);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/50 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/60"
                      >
                        <Ban className="h-3 w-3" />
                        Cancel / Reject
                      </button>
                    )}
                  </div>
                )}

                {/* Balanced Footer */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isAuthorityMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpvoteIssue(issue.id);
                        }}
                        className="btn-ghost inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                      >
                        <ThumbsUp className="h-3 w-3 text-cyan-400" />
                        <span className="font-mono">{issue.upvotes}</span>
                      </button>
                    )}
                    <a
                      href={buildIssueGmailHref({
                        toEmail: getAuthorityEmail(issue.assignedRole, issue.category),
                        id: issue.id,
                        title: issue.title,
                        priority: issue.priority,
                        location: issue.location,
                        category: issue.category,
                        status: issue.status,
                        slaLabel: sla.label,
                        assignedRole: issue.assignedRole,
                        ruleId: issue.ruleMatched?.id || 'RULE-AUTO',
                        description: issue.description,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20"
                      title="Open pre-filled alert in Gmail Web"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Gmail Web
                    </a>
                    <a
                      href={buildIssueMailtoHref({
                        toEmail: getAuthorityEmail(issue.assignedRole, issue.category),
                        id: issue.id,
                        title: issue.title,
                        priority: issue.priority,
                        location: issue.location,
                        category: issue.category,
                        status: issue.status,
                        slaLabel: sla.label,
                        assignedRole: issue.assignedRole,
                        ruleId: issue.ruleMatched?.id || 'RULE-AUTO',
                        description: issue.description,
                      })}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-200 hover:bg-sky-500/20"
                      title={`Email Alert (Draft via Mail App) to ${getAuthorityEmail(issue.assignedRole, issue.category)}`}
                    >
                      <Mail className="h-3 w-3" />
                      Mail App
                    </a>
                    {issue.photoDataUrl && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-cyan-300">
                        <Camera className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isAuthorityMode && issue.status === 'Resolved' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onVerifyFix(issue.id);
                        }}
                        className="btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
                      >
                        <Sparkles className="h-3 w-3" />
                        Verify Fix (+30 XP)
                      </button>
                    )}
                    {!isAuthorityMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeViewAsRole?.(issue.assignedRole);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                      >
                        Preview as {issue.assignedRole}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                    <span className="text-[11px] font-semibold text-cyan-300 group-hover:underline">
                      Inspect Trace &rarr;
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Compact Executive Table View */
        <div className="glass-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#080D18]/80 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-3 py-3">Priority</th>
                  <th className="px-3 py-3">Issue</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Location</th>
                  <th className="px-3 py-3">Owner</th>
                  <th className="px-3 py-3">SLA</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredIssues.map((issue) => {
                  const sla = getSlaRemainingInfo(issue.slaDeadline, issue.status);
                  const isClosed = issue.status === 'Resolved' || issue.status === 'Verified';
                  return (
                    <tr
                      key={issue.id}
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="cursor-pointer transition hover:bg-white/[0.04]"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-cyan-300 whitespace-nowrap">
                        {issue.id}
                      </td>
                      <td className="px-3 py-3">
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td className="px-3 py-3 max-w-[260px]">
                        <div className="font-semibold text-slate-100 truncate">{issue.title}</div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <CategoryBadge category={issue.category} />
                      </td>
                      <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{issue.location}</td>
                      <td className="px-3 py-3 text-slate-300 whitespace-nowrap">
                        {issue.assignedRole}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            sla.breached
                              ? 'text-rose-400'
                              : isClosed
                              ? 'text-emerald-400'
                              : 'text-cyan-300'
                          }`}
                        >
                          {sla.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <StatusBadge status={issue.status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {issue.status === 'Resolved' && !isAuthorityMode && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onVerifyFix(issue.id);
                              }}
                              className="btn-primary rounded-md px-2 py-1 text-[11px]"
                            >
                              Verify +30 XP
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGenerateDocForIssue(issue);
                            }}
                            className="btn-ghost rounded-md px-2 py-1 text-[11px]"
                          >
                            Memo
                          </button>
                          {isAuthorityMode &&
                            issue.status !== 'Verified' &&
                            issue.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openCancelModal(issue);
                                }}
                                className="inline-flex items-center gap-1 rounded-md border border-rose-500/45 bg-rose-500/15 px-2 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                              >
                                <Ban className="h-3 w-3" />
                                Cancel
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredIssues.length === 0 && (
        <div className="glass-card rounded-2xl border-dashed p-10 text-center text-sm text-slate-400">
          {isAuthorityMode
            ? `No tickets currently assigned or CC'd to ${viewAsRole} matching your filters.`
            : 'No issues match your current filters.'}
        </div>
      )}

      {/* Slide-Over Ticket Detail & Audit Drawer */}
      {selectedIssue && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedIssueId(null)}
        >
          <div
            className="h-full w-full max-w-2xl overflow-y-auto border-l border-white/15 bg-[#090F1D]/95 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-cyan-300">
                    {selectedIssue.id}
                  </span>
                  <PriorityBadge priority={selectedIssue.priority} />
                  <StatusBadge status={selectedIssue.status} />
                  {selectedIssue.isDemo && <DemoBadge />}
                  {selectedIssue.triageMs && (
                    <span className="rounded border border-white/10 bg-[#080D18] px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      Triage: {selectedIssue.triageMs}ms
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-white">
                  {selectedIssue.title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedIssue.location} · Reported by {selectedIssue.reporterName} (
                  {selectedIssue.reporterBranch})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIssueId(null)}
                className="btn-ghost rounded-lg p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Attached Photo Visual Evidence */}
              {selectedIssue.photoDataUrl && (
                <div className="rounded-xl border border-cyan-500/30 bg-[#080D18]/90 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <Camera className="h-3.5 w-3.5" />
                      Visual Evidence Attached
                    </span>
                    {selectedIssue.confidence && (
                      <span className="font-mono text-[11px] text-emerald-300">
                        {selectedIssue.confidence}% confidence
                      </span>
                    )}
                  </div>
                  <img
                    src={selectedIssue.photoDataUrl}
                    alt="Attached campus issue evidence"
                    className="max-h-72 w-full rounded-lg border border-white/10 object-cover"
                  />
                  {selectedIssue.visibleEvidenceSummary && (
                    <p className="text-xs text-slate-300">
                      <strong className="text-cyan-300">Vision Summary: </strong>
                      {selectedIssue.visibleEvidenceSummary}
                    </p>
                  )}
                </div>
              )}

              {/* Description & Engine */}
              <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Report Description
                  </span>
                  <EngineModePill mode={selectedIssue.engineMode} />
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {selectedIssue.description}
                </p>
                {selectedIssue.aiReasoning && (
                  <p className="mt-3 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2.5 text-xs text-cyan-100">
                    <strong>AI Reasoning: </strong>
                    {selectedIssue.aiReasoning}
                  </p>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                <span className="mr-auto text-xs font-semibold text-slate-300">
                  Workflow Actions:
                </span>
                {selectedIssue.status !== 'In Progress' &&
                  selectedIssue.status !== 'Resolved' &&
                  selectedIssue.status !== 'Verified' &&
                  selectedIssue.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedIssue.id, 'In Progress')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Mark In Progress
                    </button>
                  )}
                {selectedIssue.status !== 'Resolved' &&
                  selectedIssue.status !== 'Verified' &&
                  selectedIssue.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedIssue.id, 'Resolved')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  )}
                {selectedIssue.status !== 'Resolved' &&
                  selectedIssue.status !== 'Verified' &&
                  selectedIssue.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => onEscalateNow?.(selectedIssue.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Escalate Now
                    </button>
                  )}
                {selectedIssue.status !== 'Verified' && selectedIssue.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => onVerifyFix(selectedIssue.id)}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Verify Fix (+30 XP)
                  </button>
                )}
                {isAuthorityMode &&
                  selectedIssue.status !== 'Verified' &&
                  selectedIssue.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => openCancelModal(selectedIssue)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/60 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/70"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Cancel / Reject
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => handleGenerateDocForIssue(selectedIssue)}
                  className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  <FileText className="h-3.5 w-3.5 text-cyan-400" />
                  Open Memo
                </button>
              </div>

              {/* Lightweight Email Alert (Draft via Mail App + Gmail Web) */}
              <div className="flex flex-col gap-2.5 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Alert Recipient (Demo / Override)
                  </label>
                  <input
                    type="email"
                    value={emailOverride}
                    onChange={(e) => setEmailOverride(e.target.value)}
                    placeholder="authority-demo@example.com"
                    className="inset-control w-full rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildIssueMailtoHref({
                      toEmail: emailOverride,
                      id: selectedIssue.id,
                      title: selectedIssue.title,
                      priority: selectedIssue.priority,
                      location: selectedIssue.location,
                      category: selectedIssue.category,
                      status: selectedIssue.status,
                      slaLabel: getSlaRemainingInfo(selectedIssue.slaDeadline, selectedIssue.status).label,
                      assignedRole: selectedIssue.assignedRole,
                      ruleId: selectedIssue.ruleMatched?.id || 'RULE-AUTO',
                      description: selectedIssue.description,
                    })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/45 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email Alert (Draft via Mail App)
                  </a>
                  <a
                    href={buildIssueGmailHref({
                      toEmail: emailOverride,
                      id: selectedIssue.id,
                      title: selectedIssue.title,
                      priority: selectedIssue.priority,
                      location: selectedIssue.location,
                      category: selectedIssue.category,
                      status: selectedIssue.status,
                      slaLabel: getSlaRemainingInfo(selectedIssue.slaDeadline, selectedIssue.status).label,
                      assignedRole: selectedIssue.assignedRole,
                      ruleId: selectedIssue.ruleMatched?.id || 'RULE-AUTO',
                      description: selectedIssue.description,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open in Gmail Web
                  </a>
                </div>
              </div>

              {/* Agent Reasoning Trace */}
              <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Agent Reasoning Trace &amp; Matched IF/THEN Rule
                </p>
                {selectedIssue.ruleMatched && (
                  <div className="mt-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs">
                    <div className="font-mono font-bold text-indigo-300">
                      {selectedIssue.ruleMatched.id} — {selectedIssue.ruleMatched.name}
                    </div>
                    <div className="mt-1 text-slate-300">{selectedIssue.ruleMatched.condition}</div>
                    {Array.isArray(selectedIssue.ruleMatched.matchedKeywords) &&
                      selectedIssue.ruleMatched.matchedKeywords.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {selectedIssue.ruleMatched.matchedKeywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                )}
                <ul className="mt-3 space-y-1.5 font-mono text-[11px] text-slate-300">
                  {(selectedIssue.reasoningTrace || []).map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400">0{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual Escalation Chain Stepper & History */}
              <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Visual Escalation Chain &amp; History
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {(selectedIssue.escalationChain || []).map((auth, idx) => {
                    const isCurrent = auth === selectedIssue.assignedRole;
                    const slaBreached = getSlaRemainingInfo(
                      selectedIssue.slaDeadline,
                      selectedIssue.status
                    ).breached;
                    return (
                      <React.Fragment key={auth}>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                            isCurrent && slaBreached
                              ? 'border-rose-500/60 bg-rose-500/20 text-rose-200 shadow-[0_0_12px_-3px_rgba(244,63,94,0.6)]'
                              : isCurrent
                              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                              : 'border-white/10 bg-white/[0.03] text-slate-400'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isCurrent && slaBreached
                                ? 'bg-rose-400'
                                : isCurrent
                                ? 'bg-emerald-400'
                                : 'bg-slate-600'
                            }`}
                          />
                          {auth}
                        </span>
                        {idx < selectedIssue.escalationChain.length - 1 && (
                          <span className="text-slate-600">&rarr;</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {selectedIssue.escalationHistory && selectedIssue.escalationHistory.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {selectedIssue.escalationHistory.map((ev, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-200"
                      >
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                        <div>
                          <span className="font-semibold">
                            {ev.from} &rarr; {ev.to}
                          </span>
                          <p className="text-[11px] text-rose-300/80">{ev.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    No SLA breaches recorded yet. Watchdog armed for {selectedIssue.slaHours}h SLA.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Authority Cancel / Reject Confirmation Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setCancelTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-rose-500/35 bg-[#0A101F] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  <Ban className="h-3 w-3" /> Cancelling as {activeRoleLabel}
                </div>
                <h3 className="mt-2 text-base font-bold text-white">
                  Cancel / Reject Ticket <span className="font-mono text-cyan-300">{cancelTarget.id}</span>
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  {cancelTarget.title} · Reporter: <span className="text-slate-200">{cancelTarget.reporterName}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCancel} className="space-y-4">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Select Cancellation Reason
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      id: 'Fake / Spam Report',
                      desc: 'Fabricated / prank submission',
                      penalty: '-20 XP Clawback · +1 Spam Strike',
                      danger: true,
                    },
                    {
                      id: 'Duplicate / Already Handled',
                      desc: 'Tracked under another active ticket',
                      penalty: 'No penalty',
                      danger: false,
                    },
                    {
                      id: 'Invalid / Out of Scope',
                      desc: 'Outside campus / non-actionable',
                      penalty: 'No penalty',
                      danger: false,
                    },
                    {
                      id: 'False Alarm (Good Faith)',
                      desc: 'Honest mistake verified on check',
                      penalty: 'No penalty',
                      danger: false,
                    },
                  ].map((opt) => {
                    const active = cancelReason === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCancelReason(opt.id)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          active
                            ? opt.danger
                              ? 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                              : 'border-cyan-500/60 bg-cyan-500/15 text-cyan-100'
                            : 'border-white/10 bg-[#080D18]/85 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.id}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{opt.desc}</div>
                        <span
                          className={`mt-1.5 inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            opt.danger
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                              : 'bg-white/[0.06] text-slate-400'
                          }`}
                        >
                          {opt.penalty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Authority Remark (Optional)
                </label>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {[
                    'No issue found on spot check',
                    'Prank / fabricated submission',
                    'Already tracked under another ticket',
                    'Outside campus jurisdiction',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setCancelNote(chip)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={cancelNote}
                  onChange={(e) => setCancelNote(e.target.value)}
                  placeholder="Enter inspection findings or reason for closure..."
                  className="w-full rounded-xl border border-white/10 bg-[#080D18] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-rose-500/50 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.08]"
                >
                  Keep Open
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/25 hover:bg-rose-400 transition"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Confirm Cancel Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
