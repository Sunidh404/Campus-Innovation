import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowRight,
  Award,
  Bell,
  Building2,
  Camera,
  Clock,
  FastForward,
  Flame,
  MapPin,
  Mic,
  Radio,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORIES, getSlaRemainingInfo, sortIssuesByPriority } from '../lib/agentEngine.js';
import { getLevelInfo, QUICK_LOCATION_CHIPS, SAMPLE_SCENARIOS } from '../data/seedData.js';

const CATEGORY_COLORS = {
  Safety: '#f43f5e',
  'Exam & Academics': '#6366f1',
  Mess: '#f59e0b',
  'Labs & Infra': '#06b6d4',
  'Wi-Fi & IT': '#38bdf8',
  Hostel: '#94a3b8',
};

function SlaCircularRing({ percent }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  const stroke = percent >= 75 ? '#10b981' : percent >= 45 ? '#f59e0b' : '#f43f5e';

  return (
    <div className="relative flex h-12 w-12 items-center justify-center shrink-0">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="4.5"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms ease' }}
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold text-slate-200 tabular-nums">
        {percent}%
      </span>
    </div>
  );
}

export default function OverviewDashboard({
  state,
  onSimulateSla,
  onLaunchScenario,
  onNavigate,
  onOpenTicket,
  lastSimMessage,
}) {
  const { issues, bookings, userProfile, notifications, simHoursOffset } = state;
  const [quickNote, setQuickNote] = useState('');
  const [quickLoc, setQuickLoc] = useState('Hostel');

  const openIssues = issues.filter(
    (i) => i.status !== 'Resolved' && i.status !== 'Verified' && i.status !== 'Cancelled'
  );
  const p1OpenCount = openIssues.filter((i) => i.priority === 'P1').length;
  const escalatedCount = issues.filter((i) => i.status === 'Escalated').length;

  const slaHealthyCount = openIssues.filter(
    (i) => !getSlaRemainingInfo(i.slaDeadline, i.status).breached
  ).length;
  const avgSlaHealth =
    openIssues.length === 0 ? 100 : Math.round((slaHealthyCount / openIssues.length) * 100);

  const levelInfo = getLevelInfo(userProfile.xp);

  const criticalPulseTickets = sortIssuesByPriority(openIssues)
    .filter((i) => i.priority === 'P1' || getSlaRemainingInfo(i.slaDeadline, i.status).breached)
    .slice(0, 4);

  const totalIssuesCount = Math.max(1, issues.length);
  const categoryData = CATEGORIES.map((cat) => {
    const count = issues.filter((i) => i.category === cat).length;
    return {
      category: cat.replace(' & ', '/'),
      fullCategory: cat,
      count,
      share: Math.round((count / totalIssuesCount) * 100),
    };
  });

  const deptMap = {};
  for (const issue of issues) {
    if (issue.status === 'Cancelled') continue;
    const dept = issue.department || 'General Ops';
    const shortDept = dept
      .replace('Campus ', '')
      .replace(' Governance', '')
      .replace(' Wing', '')
      .replace(' Infrastructure', ' Infra');
    if (!deptMap[shortDept]) {
      deptMap[shortDept] = { department: shortDept, Active: 0, Resolved: 0 };
    }
    if (issue.status === 'Resolved' || issue.status === 'Verified') {
      deptMap[shortDept].Resolved += 1;
    } else {
      deptMap[shortDept].Active += 1;
    }
  }
  const departmentData = Object.values(deptMap);

  return (
    <div className="space-y-5">
      {/* Hero Quick-Launch Strip */}
      <div className="glass-card relative overflow-hidden rounded-2xl p-5 border-emerald-500/25">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Zap className="h-3 w-3" /> 10-Sec Quick Report
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-cyan-400 text-cyan-400" />
                Multimodal Vision + Voice Ready
              </span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-white">
              Spot a campus hazard, mess issue, or lab fault?
            </h2>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {QUICK_LOCATION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuickLoc(chip)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    quickLoc === chip
                      ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200 shadow-[0_0_12px_-4px_rgba(16,185,129,0.5)]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                >
                  <MapPin className="h-3 w-3 text-cyan-400" />
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-lg">
            <div className="inset-control flex flex-1 items-center gap-2 rounded-xl px-3 py-1.5">
              <input
                type="text"
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder={`Describe issue at ${quickLoc}...`}
                className="w-full bg-transparent py-1 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  onLaunchScenario({
                    title: quickNote.trim() || '',
                    description: quickNote.trim() || '',
                    location: quickLoc,
                  })
                }
                title="Open Voice & Photo Studio"
                className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-cyan-300 hover:bg-white/[0.08]"
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                onLaunchScenario({
                  title: quickNote.trim() || '',
                  description: quickNote.trim() || '',
                  location: quickLoc,
                })
              }
              className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs shrink-0"
            >
              <Camera className="h-4 w-4" />
              Snap / Report
            </button>
          </div>
        </div>
      </div>

      {/* Live P1 Critical Pulse Ticker */}
      {criticalPulseTickets.length > 0 && (
        <div className="glass-card flex flex-wrap items-center gap-2.5 rounded-xl border-rose-500/30 bg-rose-950/20 px-4 py-2.5">
          <div className="flex items-center gap-2 shrink-0">
            <span className="live-dot h-2 w-2 rounded-full bg-rose-400 text-rose-400" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-rose-300">
              Live P1 Pulse
            </span>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {criticalPulseTickets.map((t) => {
              const sla = getSlaRemainingInfo(t.slaDeadline, t.status);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onOpenTicket?.(t.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-left text-[11px] text-rose-100 transition hover:border-rose-400/70 hover:bg-rose-500/20"
                >
                  <span className="font-mono font-bold text-rose-300">{t.id}</span>
                  <span className="truncate max-w-[180px] font-medium">{t.title}</span>
                  <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                    {sla.breached ? 'Breached' : sla.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI Bento Grid (5 Clickable Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => onNavigate('issues')}
          className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-cyan-500/15 blur-xl" />
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Open Issues</span>
            <span className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-1.5 text-cyan-400">
              <Activity className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
              {openIssues.length}
            </span>
            <span className="font-mono text-xs font-semibold text-rose-400 tabular-nums">
              {p1OpenCount} P1
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Across {issues.length} tracked tickets</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('issues')}
          className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-emerald-500/15 blur-xl" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-slate-400">Avg SLA Health</div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold tracking-tight text-emerald-400 tabular-nums">
                  {avgSlaHealth}%
                </span>
                <span className="text-[11px] text-slate-400">on-target</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {slaHealthyCount}/{openIssues.length || 0} within SLA
              </p>
            </div>
            <SlaCircularRing percent={avgSlaHealth} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('issues', { status: 'Escalated' })}
          className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-rose-500/15 blur-xl" />
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Auto-Escalated</span>
            <span className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-400">
              <AlertOctagon className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-rose-400 tabular-nums">
              {escalatedCount}
            </span>
            <span className="text-[11px] text-slate-400">memos issued</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Filter escalated queue &rarr;</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('resources')}
          className="glass-card glass-card-hover relative overflow-hidden rounded-2xl p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-indigo-500/15 blur-xl" />
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Active Lab Bookings</span>
            <span className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 p-1.5 text-indigo-300">
              <Building2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white tabular-nums">
              {bookings.length}
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-400">0 clashes</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">{state.resources.length} campus spaces live</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('leaderboard')}
          className="glass-card glass-card-hover relative overflow-hidden rounded-2xl border-emerald-500/25 p-4 text-left"
        >
          <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-amber-500/15 blur-xl" />
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Civic Karma XP</span>
            <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-1.5 text-amber-400">
              <Award className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-emerald-300 tabular-nums">
              {userProfile.xp}
            </span>
            <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-amber-300">
              <Flame className="h-3 w-3" /> {userProfile.streakDays}d
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Tier {levelInfo.tier}: <span className="font-semibold text-emerald-300">{levelInfo.level}</span>
          </p>
        </button>
      </div>

      {/* Interactive Control Deck: Demo Scenarios + SLA Clock Simulator */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="glass-card xl:col-span-7 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-white">Live Hackathon Demo Triggers</h2>
                <p className="text-xs text-slate-400">
                  1-click scenarios to showcase P1 triage &amp; duplicate clustering
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('submit')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Open Studio <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SAMPLE_SCENARIOS.slice(0, 3).map((scen) => (
              <button
                key={scen.id}
                type="button"
                onClick={() => onLaunchScenario(scen)}
                className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#080D18]/90 p-3 text-left transition hover:border-emerald-500/45 hover:bg-[#111C33]/85"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-300">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        scen.tone === 'red'
                          ? 'bg-rose-400'
                          : scen.tone === 'amber'
                          ? 'bg-amber-400'
                          : 'bg-cyan-400'
                      }`}
                    />
                    {scen.badge}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-100 leading-snug">
                  {scen.label.replace(/\s*\([^)]*\)/, '')}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">{scen.location}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card xl:col-span-5 rounded-2xl border-amber-500/25 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
                <FastForward className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-white">Simulate SLA Clock</h2>
                <p className="text-xs text-slate-400">
                  Time-travel deadlines to fire live auto-escalations
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-[#080D18] px-2.5 py-1 font-mono text-xs font-bold text-amber-300 tabular-nums">
              <Radio className="h-3 w-3 text-amber-400" />+{simHoursOffset}h sim
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulateSla(6)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 active:scale-[0.98]"
            >
              <Clock className="h-3.5 w-3.5" />
              Advance +6h
            </button>
            <button
              type="button"
              onClick={() => onSimulateSla(24)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 active:scale-[0.98]"
            >
              <Zap className="h-3.5 w-3.5" />
              Advance +24h
            </button>
            <button
              type="button"
              onClick={() => onNavigate('automation')}
              className="ml-auto text-xs font-semibold text-slate-400 hover:text-cyan-300"
            >
              View Memos &rarr;
            </button>
          </div>
          {lastSimMessage && (
            <p className="mt-3 rounded-xl border border-emerald-500/25 bg-[#080D18]/90 px-3 py-2 text-xs text-emerald-300">
              {lastSimMessage}
            </p>
          )}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Issues by Category</h3>
              <p className="text-xs text-slate-400">
                Click any bar to filter Issues &amp; Escalations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('issues')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Inspect Board &rarr;
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 18, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(6, 182, 212, 0.08)' }}
                  formatter={(value, _name, props) => [
                    `${value} tickets (${props.payload.share}%)`,
                    props.payload.fullCategory,
                  ]}
                  contentStyle={{
                    backgroundColor: '#080D18',
                    borderColor: 'rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar
                  dataKey="count"
                  radius={[7, 7, 0, 0]}
                  name="Tickets"
                  className="cursor-pointer"
                  onClick={(entry) => {
                    if (entry?.fullCategory) {
                      onNavigate('issues', { category: entry.fullCategory });
                    }
                  }}
                >
                  <LabelList
                    dataKey="count"
                    position="top"
                    fill="#cbd5e1"
                    fontSize={11}
                    fontFamily="JetBrains Mono"
                  />
                  {categoryData.map((entry) => (
                    <Cell
                      key={entry.fullCategory}
                      fill={CATEGORY_COLORS[entry.fullCategory] || '#06b6d4'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Department Resolution Performance</h3>
              <p className="text-xs text-slate-400">Active queue vs Resolved/Verified completions</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Active
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Resolved
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 12, right: 12, left: -18, bottom: 8 }}>
                <defs>
                  <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0.75} />
                  </linearGradient>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#080D18',
                    borderColor: 'rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="Active" stackId="a" fill="url(#activeGrad)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Resolved" stackId="a" fill="url(#resolvedGrad)" radius={[7, 7, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Automated Dispatch Feed */}
      <div className="glass-card rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Automated Notification &amp; Escalation Log
            </h3>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Latest {Math.min(6, notifications.length)} dispatches
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {notifications.slice(0, 6).map((n) => (
            <div
              key={n.id}
              className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#080D18]/85 p-3 transition hover:border-white/15"
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  n.type === 'escalation'
                    ? 'bg-rose-400'
                    : n.type === 'dispatch'
                    ? 'bg-amber-400'
                    : n.type === 'watchdog'
                    ? 'bg-indigo-400'
                    : 'bg-emerald-400'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-100">{n.channel}</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {n.ticketId} ·{' '}
                    {new Date(n.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
