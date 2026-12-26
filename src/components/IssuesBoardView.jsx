import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  Mail,
  Search,
  ShieldAlert,
  Sparkles,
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
  onUpdateStatus,
  onVerifyFix,
  onEscalateNow,
  onUpvoteIssue,
  onOpenDocument,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('priority'); // 'priority' | 'newest' | 'upvotes'
  const [selectedIssueId, setSelectedIssueId] = useState(null);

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
      (i) => i.status !== 'Resolved' && i.status !== 'Verified'
    );
    const p1OrZone = active.filter(
      (i) => i.priority === 'P1' || getEffectiveCcRoles(i).includes(viewAsRole)
    );
    const breached = active.filter(
      (i) => getSlaRemainingInfo(i.slaDeadline, i.status).breached
    );
    return {
      assignedTotal: authorityScopedIssues.length,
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

  return (
    <div className="space-y-5">
      {/* Authority Action Dashboard Banner when viewing as an Authority */}
      {isAuthorityMode && (
        <div className="rounded-2xl border border-amber-500/40 bg-gradient-to-r from-slate-900 via-[#0f172a] to-amber-950/25 p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <UserCheck className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Authority Action Dashboard
                  </span>
                </div>
                <h2 className="mt-1 text-base font-extrabold text-slate-100">
                  Authority Portal — Viewing as{' '}
                  <span className="text-teal-300">
                    {AUTHORITY_ROLES.find((r) => r.id === viewAsRole)?.label || viewAsRole}
                  </span>
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeViewAsRole?.('student')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-teal-500/50 hover:text-teal-300"
            >
              Switch back to Student View
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <span className="text-[11px] text-slate-400">Assigned to Me</span>
              <p className="mt-1 text-xl font-extrabold text-slate-100">
                {authorityStats.assignedTotal}
              </p>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
              <span className="text-[11px] text-rose-200">Critical P1 / Zone Alerts</span>
              <p className="mt-1 text-xl font-extrabold text-rose-300">
                {authorityStats.criticalOrZone}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
              <span className="text-[11px] text-amber-200">SLA Breached</span>
              <p className="mt-1 text-xl font-extrabold text-amber-300">
                {authorityStats.breached}
              </p>
            </div>
            <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3">
              <span className="text-[11px] text-teal-200">Pending Action</span>
              <p className="mt-1 text-xl font-extrabold text-teal-300">
                {authorityStats.pendingAction}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters + Role Switcher + Sort Bar */}
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket ID, issue, location, or authority..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-slate-950 px-2.5 py-1.5">
              <UserCheck className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-[11px] font-semibold text-slate-400">View As:</span>
              <select
                value={viewAsRole}
                onChange={(e) => onChangeViewAsRole?.(e.target.value)}
                className="bg-transparent text-xs font-semibold text-amber-200 focus:outline-none"
              >
                {AUTHORITY_ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-slate-950 text-slate-100">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <Filter className="h-4 w-4 text-slate-500 hidden sm:block" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-teal-500/35 bg-slate-950 px-3 py-2 text-xs font-semibold text-teal-300 focus:border-teal-500 focus:outline-none"
            >
              <option value="priority">Sort: Priority &amp; Urgency (Default)</option>
              <option value="newest">Sort: Newest First</option>
              <option value="upvotes">Sort: Most Upvoted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Issue Cards List */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {filteredIssues.map((issue) => {
          const sla = getSlaRemainingInfo(issue.slaDeadline, issue.status);
          const ccRoles = getEffectiveCcRoles(issue);
          const isZoneAlertCc =
            isAuthorityMode &&
            viewAsRole !== 'all_authorities' &&
            issue.assignedRole !== viewAsRole &&
            ccRoles.includes(viewAsRole);
          const isClosed = issue.status === 'Resolved' || issue.status === 'Verified';

          return (
            <div
              key={issue.id}
              onClick={() => setSelectedIssueId(issue.id)}
              className={`group cursor-pointer rounded-2xl border p-4 transition hover:bg-slate-900 ${
                isZoneAlertCc || (issue.priority === 'P1' && !isClosed)
                  ? 'border-rose-500/45 bg-[#131320] hover:border-rose-400/70'
                  : 'border-slate-800 bg-[#0f172a] hover:border-teal-500/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-400">{issue.id}</span>
                  <PriorityBadge priority={issue.priority} />
                  <CategoryBadge category={issue.category} />
                  {isZoneAlertCc && (
                    <span className="inline-flex items-center gap-1 rounded border border-rose-500/50 bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                      <AlertOctagon className="h-3 w-3" />
                      URGENT ZONE ALERT (CC)
                    </span>
                  )}
                  {issue.isDemo && <DemoBadge />}
                  {issue.triageMs && (
                    <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-teal-300">
                      <Zap className="h-2.5 w-2.5" />
                      {issue.triageMs}ms
                    </span>
                  )}
                </div>
                <StatusBadge status={issue.status} />
              </div>

              <div className="mt-2.5 flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-teal-300 transition">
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
                    className="h-14 w-14 shrink-0 rounded-lg border border-slate-700 object-cover"
                  />
                )}
              </div>

              {issue.aiReasoning && (
                <p className="mt-2 line-clamp-1 rounded-lg border border-teal-500/20 bg-teal-500/5 px-2.5 py-1 text-[11px] text-teal-200/90">
                  <span className="font-semibold text-teal-300">AI: </span>
                  {issue.aiReasoning}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  Location: <strong className="text-slate-200">{issue.location}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    Owner: <strong className="text-slate-200">{issue.assignedRole}</strong>
                  </span>
                  {ccRoles.length > 0 && (
                    <span className="rounded bg-rose-500/10 border border-rose-500/30 px-1.5 py-0.5 text-[10px] text-rose-200">
                      CC: {ccRoles.join(', ')}
                    </span>
                  )}
                </div>
              </div>

              {/* SLA Progress Bar */}
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">SLA ({issue.slaHours}h target)</span>
                  <span
                    className={`font-mono font-medium ${
                      sla.breached
                        ? 'text-rose-400'
                        : isClosed
                        ? 'text-emerald-400'
                        : 'text-teal-300'
                    }`}
                  >
                    {sla.label}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      sla.breached
                        ? 'bg-rose-500 w-full'
                        : isClosed
                        ? 'bg-emerald-500'
                        : 'bg-teal-500'
                    }`}
                    style={{ width: sla.breached ? '100%' : `${sla.percentRemaining}%` }}
                  />
                </div>
              </div>

              {/* Authority Action Bar (when in Authority Mode) */}
              {isAuthorityMode && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-2.5">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-teal-500/50"
                  >
                    <FileText className="h-3 w-3 text-teal-400" />
                    Open Memo
                  </button>
                </div>
              )}

              {/* Bottom Utility Bar */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isAuthorityMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpvoteIssue(issue.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-teal-500/50 hover:text-teal-300"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {issue.upvotes}
                    </button>
                  )}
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
                    title={`Draft email alert to ${getAuthorityEmail(issue.assignedRole, issue.category)}`}
                  >
                    <Mail className="h-3 w-3" />
                    Email Alert (Draft via Mail App)
                  </a>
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
                    title="Compose alert in Gmail Web"
                  >
                    <ExternalLink className="h-3 w-3" />
                    Open in Gmail Web
                  </a>
                  {issue.ruleMatched?.id && (
                    <span className="font-mono text-[11px] text-slate-500">
                      {issue.ruleMatched.id}
                    </span>
                  )}
                  {issue.photoDataUrl && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-teal-400">
                      <Camera className="h-3 w-3" /> Photo
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
                  {!isAuthorityMode && issue.status === 'Resolved' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVerifyFix(issue.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                    >
                      <Sparkles className="h-3 w-3" />
                      Verify Fix (+30 XP)
                    </button>
                  )}
                  <span className="text-[11px] font-medium text-teal-400">Inspect Trace &rarr;</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIssues.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0f172a] p-10 text-center text-sm text-slate-400">
          {isAuthorityMode
            ? `No tickets currently assigned or CC'd to ${viewAsRole} matching your filters.`
            : 'No issues match your current filters.'}
        </div>
      )}

      {/* Issue Detail Drawer / Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/75 backdrop-blur-sm">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-slate-800 bg-[#0f172a] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-teal-400">
                    {selectedIssue.id}
                  </span>
                  <PriorityBadge priority={selectedIssue.priority} />
                  <StatusBadge status={selectedIssue.status} />
                  {selectedIssue.isDemo && <DemoBadge />}
                  {selectedIssue.triageMs && (
                    <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-teal-300">
                      Triage: {selectedIssue.triageMs}ms
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-100">{selectedIssue.title}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedIssue.location} · Reported by {selectedIssue.reporterName} (
                  {selectedIssue.reporterBranch})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIssueId(null)}
                className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* Attached Photo Visual Evidence */}
              {selectedIssue.photoDataUrl && (
                <div className="rounded-xl border border-teal-500/30 bg-slate-950/80 p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-400">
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
                    className="max-h-72 w-full rounded-lg border border-slate-800 object-cover"
                  />
                  {selectedIssue.visibleEvidenceSummary && (
                    <p className="text-xs text-slate-300">
                      <strong className="text-teal-300">Vision Summary: </strong>
                      {selectedIssue.visibleEvidenceSummary}
                    </p>
                  )}
                </div>
              )}

              {/* Description & Engine */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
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
                  <p className="mt-3 rounded-lg border border-teal-500/25 bg-teal-500/5 p-2.5 text-xs text-teal-200">
                    <strong>AI Reasoning: </strong>
                    {selectedIssue.aiReasoning}
                  </p>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                <span className="mr-auto text-xs font-semibold text-slate-300">
                  Workflow Actions:
                </span>
                {selectedIssue.status !== 'In Progress' &&
                  selectedIssue.status !== 'Resolved' &&
                  selectedIssue.status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedIssue.id, 'In Progress')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Mark In Progress
                    </button>
                  )}
                {selectedIssue.status !== 'Resolved' && selectedIssue.status !== 'Verified' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(selectedIssue.id, 'Resolved')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Resolved
                  </button>
                )}
                {selectedIssue.status !== 'Resolved' && selectedIssue.status !== 'Verified' && (
                  <button
                    type="button"
                    onClick={() => onEscalateNow?.(selectedIssue.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Escalate Now
                  </button>
                )}
                {selectedIssue.status !== 'Verified' && (
                  <button
                    type="button"
                    onClick={() => onVerifyFix(selectedIssue.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Verify Fix (+30 XP)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleGenerateDocForIssue(selectedIssue)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:border-teal-500/50"
                >
                  <FileText className="h-3.5 w-3.5 text-teal-400" />
                  Generate Formal Document
                </button>
              </div>

              {/* Lightweight Email Alert (Draft via Mail App + Gmail Web) */}
              <div className="flex flex-col gap-2 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-col gap-1">
                  <label className="text-[11px] font-semibold text-slate-300">
                    Authority Recipient Email (Demo Placeholder / Editable Override)
                  </label>
                  <input
                    type="email"
                    value={emailOverride}
                    onChange={(e) => setEmailOverride(e.target.value)}
                    placeholder="authority-demo@example.com"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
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
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-400">
                  Agent Reasoning Trace &amp; Matched IF/THEN Rule
                </p>
                {selectedIssue.ruleMatched && (
                  <div className="mt-2 rounded-lg border border-teal-500/25 bg-teal-500/5 p-3 text-xs">
                    <div className="font-mono font-bold text-teal-300">
                      {selectedIssue.ruleMatched.id} — {selectedIssue.ruleMatched.name}
                    </div>
                    <div className="mt-1 text-slate-300">{selectedIssue.ruleMatched.condition}</div>
                  </div>
                )}
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {(selectedIssue.reasoningTrace || []).map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-teal-400">0{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Escalation Chain & History */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Authority Escalation Chain &amp; History
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {(selectedIssue.escalationChain || []).map((auth, idx) => {
                    const isCurrent = auth === selectedIssue.assignedRole;
                    return (
                      <React.Fragment key={auth}>
                        <span
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            isCurrent
                              ? 'border-teal-500 bg-teal-500/20 text-teal-200'
                              : 'border-slate-800 bg-slate-900 text-slate-400'
                          }`}
                        >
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
    </div>
  );
}
