import React from 'react';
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
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORIES, getSlaRemainingInfo } from '../lib/agentEngine.js';
import { getLevelInfo, QUICK_LOCATION_CHIPS, SAMPLE_SCENARIOS } from '../data/seedData.js';

const CATEGORY_COLORS = {
  Safety: '#f43f5e',
  'Exam & Academics': '#22d3ee',
  Mess: '#f59e0b',
  'Labs & Infra': '#14b8a6',
  'Wi-Fi & IT': '#38bdf8',
  Hostel: '#94a3b8',
};

export default function OverviewDashboard({
  state,
  onSimulateSla,
  onLaunchScenario,
  onNavigate,
  lastSimMessage,
}) {
  const { issues, bookings, userProfile, notifications, simHoursOffset } = state;

  const openIssues = issues.filter((i) => i.status !== 'Resolved' && i.status !== 'Verified');
  const p1OpenCount = openIssues.filter((i) => i.priority === 'P1').length;
  const escalatedCount = issues.filter((i) => i.status === 'Escalated').length;

  const slaHealthyCount = openIssues.filter(
    (i) => !getSlaRemainingInfo(i.slaDeadline, i.status).breached
  ).length;
  const avgSlaHealth =
    openIssues.length === 0 ? 100 : Math.round((slaHealthyCount / openIssues.length) * 100);

  const levelInfo = getLevelInfo(userProfile.xp);

  const categoryData = CATEGORIES.map((cat) => ({
    category: cat.replace(' & ', '/'),
    fullCategory: cat,
    count: issues.filter((i) => i.category === cat).length,
  }));

  const deptMap = {};
  for (const issue of issues) {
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

  const [quickNote, setQuickNote] = React.useState('');
  const [quickLoc, setQuickLoc] = React.useState('Hostel');

  return (
    <div className="space-y-6">
      {/* Default Hero Card: 10-Sec Quick Report */}
      <div className="rounded-2xl border border-teal-500/40 bg-gradient-to-r from-[#0f172a] via-slate-900 to-teal-950/40 p-5 shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
              <Zap className="h-3 w-3" /> 10-Sec Quick Report
            </span>
            <h2 className="text-lg font-extrabold text-slate-100">
              Spot a campus hazard, mess issue, or lab fault?
            </h2>
            <p className="text-xs text-slate-400">
              Tap a location chip, snap a photo or speak — Gemini Vision &amp; SLA rules route it in seconds.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_LOCATION_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuickLoc(chip)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    quickLoc === chip
                      ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                      : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:border-teal-500/50'
                  }`}
                >
                  <MapPin className="h-3 w-3 text-teal-400" />
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md">
            <input
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder={`Describe issue at ${quickLoc}...`}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 shrink-0"
            >
              <Camera className="h-4 w-4" />
              Snap / Report
            </button>
          </div>
        </div>
      </div>

      {/* Quick Demo Triggers & Live SLA Clock Simulator */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-2xl border border-teal-500/30 bg-gradient-to-br from-slate-900 via-[#0f172a] to-teal-950/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/15 text-teal-400">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-100">
                  Live Hackathon Demo Triggers
                </h2>
                <p className="text-xs text-slate-400">
                  Try a 1-click P1 safety hazard or duplicate cluster check in Agentic Intake
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('submit')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300"
            >
              Open Intake <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {SAMPLE_SCENARIOS.slice(0, 3).map((scen) => (
              <button
                key={scen.id}
                type="button"
                onClick={() => onLaunchScenario(scen)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-teal-500/60 hover:bg-slate-800"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    scen.tone === 'red'
                      ? 'bg-rose-400'
                      : scen.tone === 'amber'
                      ? 'bg-amber-400'
                      : 'bg-teal-400'
                  }`}
                />
                {scen.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Simulate SLA Clock */}
        <div className="xl:col-span-5 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                <FastForward className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-100">Simulate SLA Clock</h2>
                <p className="text-xs text-slate-400">
                  Advance deadline timers to trigger real auto-escalations & memos
                </p>
              </div>
            </div>
            <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-xs text-amber-300">
              +{simHoursOffset}h sim
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulateSla(6)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <Clock className="h-3.5 w-3.5" />
              Advance +6h
            </button>
            <button
              type="button"
              onClick={() => onSimulateSla(24)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <Zap className="h-3.5 w-3.5" />
              Advance +24h
            </button>
            <button
              type="button"
              onClick={() => onNavigate('automation')}
              className="ml-auto text-xs font-medium text-slate-400 hover:text-teal-300"
            >
              View Memos &rarr;
            </button>
          </div>
          {lastSimMessage && (
            <p className="mt-2.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 text-xs text-teal-300">
              {lastSimMessage}
            </p>
          )}
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Open Issues</span>
            <Activity className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-100">{openIssues.length}</span>
            <span className="text-xs text-rose-400 font-medium">{p1OpenCount} P1 Critical</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Across {issues.length} total tracked tickets</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Avg SLA Health</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-400">{avgSlaHealth}%</span>
            <span className="text-xs text-slate-400">on-target</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                avgSlaHealth >= 75 ? 'bg-emerald-500' : avgSlaHealth >= 45 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${avgSlaHealth}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Auto-Escalated</span>
            <AlertOctagon className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-rose-400">{escalatedCount}</span>
            <span className="text-xs text-slate-400">memos issued</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">Authority chain enforced</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Active Lab Bookings</span>
            <Building2 className="h-4 w-4 text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-slate-100">{bookings.length}</span>
            <span className="text-xs text-teal-400">0 clashes</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">{state.resources.length} campus resources live</p>
        </div>

        <div className="rounded-2xl border border-teal-500/30 bg-[#0f172a] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Civic Karma XP</span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-teal-300">{userProfile.xp}</span>
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-300">
              <Flame className="h-3 w-3" /> {userProfile.streakDays}d
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Tier {levelInfo.tier}: <span className="text-teal-300 font-medium">{levelInfo.level}</span>
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Issues by Category</h3>
              <p className="text-xs text-slate-400">Live distribution routed by Campus Innovation rules</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('issues')}
              className="text-xs font-medium text-teal-400 hover:text-teal-300"
            >
              Inspect Board &rarr;
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(20, 184, 166, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#090d16',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Tickets">
                  {categoryData.map((entry) => (
                    <Cell
                      key={entry.fullCategory}
                      fill={CATEGORY_COLORS[entry.fullCategory] || '#14b8a6'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Department Resolution Performance</h3>
              <p className="text-xs text-slate-400">Active queue vs Resolved/Verified completions</p>
            </div>
            <span className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-400">
              SLA Audit
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#090d16',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="Active" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Resolved" stackId="a" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Automated Dispatch Feed */}
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-teal-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Automated Notification & Escalation Log
            </h3>
          </div>
          <span className="text-xs text-slate-400">Latest {Math.min(6, notifications.length)} dispatches</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {notifications.slice(0, 6).map((n) => (
            <div
              key={n.id}
              className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3"
            >
              <span
                className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                  n.type === 'escalation'
                    ? 'bg-rose-400'
                    : n.type === 'dispatch'
                    ? 'bg-amber-400'
                    : n.type === 'watchdog'
                    ? 'bg-sky-400'
                    : 'bg-emerald-400'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-200">{n.channel}</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {n.ticketId} · {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
