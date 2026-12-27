import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  ClipboardList,
  Command,
  Cpu,
  FastForward,
  Flame,
  Gift,
  LayoutDashboard,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from 'lucide-react';
import { AUTHORITY_ROLES } from '../lib/agentEngine.js';
import { SAMPLE_SCENARIOS } from '../data/seedData.js';
import { PriorityBadge } from './StatusBadges.jsx';

export default function CommandPalette({
  open,
  onClose,
  issues,
  onNavigate,
  onOpenRewards,
  onChangeRole,
  onSelectTicket,
  onSimulateSla,
  onLaunchScenario,
  onResetDemo,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    // 1. Navigation Tabs
    const navEntries = [
      { id: 'nav-overview', group: 'Navigate', label: 'Overview Dashboard', sub: 'Executive Telemetry & KPIs', icon: LayoutDashboard, action: () => onNavigate('overview') },
      { id: 'nav-submit', group: 'Navigate', label: '10-Sec Quick Report', sub: 'Photo Vision & Voice Studio', icon: PlusCircle, action: () => onNavigate('submit') },
      { id: 'nav-issues', group: 'Navigate', label: 'Issues & Escalations', sub: 'Priority Board & Authority Portal', icon: ClipboardList, action: () => onNavigate('issues') },
      { id: 'nav-resources', group: 'Navigate', label: 'Smart Rooms & Labs', sub: 'Visual Clash-Free Scheduler', icon: Building2, action: () => onNavigate('resources') },
      { id: 'nav-automation', group: 'Navigate', label: 'Automation & Rules Lab', sub: 'Dry-Run Tester & Document Center', icon: Cpu, action: () => onNavigate('automation') },
      { id: 'nav-leaderboard', group: 'Navigate', label: 'Civic Karma & Quests', sub: 'Badges, XP & Hostel Leaderboard', icon: Award, action: () => onNavigate('leaderboard') },
      { id: 'nav-rewards-store', group: 'Navigate', label: 'Open Rewards & Merch Store (Hoodies, Shades, Jeans)', sub: 'Claim milestone drops without spending XP', icon: Gift, action: () => onOpenRewards?.('store') },
      { id: 'nav-doom-hoodie', group: 'Navigate', label: 'View Dr. Doom & Marvel Hoodies', sub: '1,000–1,200 XP Collector Editions · Powered by Techsrijan', icon: Sparkles, action: () => onOpenRewards?.('store') },
      { id: 'nav-rewards-vouchers', group: 'Navigate', label: 'Open My Reward Vouchers', sub: 'SAC Desk pickup codes & printable passes', icon: Ticket, action: () => onOpenRewards?.('vouchers') },
    ];

    // 2. Role Switches
    const roleEntries = AUTHORITY_ROLES.map((r) => ({
      id: `role-${r.id}`,
      group: 'Switch Role',
      label: `View As: ${r.label}`,
      sub: r.id === 'student' ? 'Student experience & verification' : 'Open Authority Action Dashboard',
      icon: UserCheck,
      action: () => onChangeRole(r.id),
    }));

    // 3. Quick Demo Actions
    const safetyScenario = SAMPLE_SCENARIOS[0];
    const quickEntries = [
      {
        id: 'act-sla-6',
        group: 'Demo Actions',
        label: 'Simulate SLA Clock: Advance +6h',
        sub: 'Checks deadlines & triggers auto-escalations',
        icon: FastForward,
        action: () => onSimulateSla(6),
      },
      {
        id: 'act-sla-24',
        group: 'Demo Actions',
        label: 'Simulate SLA Clock: Advance +24h',
        sub: 'Fast-forward 24h & issue Escalation Memos',
        icon: FastForward,
        action: () => onSimulateSla(24),
      },
      {
        id: 'act-scen-spark',
        group: 'Demo Actions',
        label: 'Run Scenario: Sparking Socket in Hostel B (P1)',
        sub: 'Prefills 10-Sec Quick Report with P1 safety hazard',
        icon: Flame,
        action: () => onLaunchScenario(safetyScenario),
      },
      {
        id: 'act-proctor-audit',
        group: 'Demo Actions',
        label: 'Switch to Chief Proctor (Cancel/Audit Issues)',
        sub: 'Inspect Authority Portal & Cancel/Reject spam tickets',
        icon: ShieldAlert,
        action: () => onChangeRole('Chief Proctor'),
      },
      {
        id: 'act-reset',
        group: 'Demo Actions',
        label: 'Reset Demo Data',
        sub: 'Restore initial 14 seed tickets & bookings',
        icon: RotateCcw,
        action: () => onResetDemo(),
      },
    ];

    // 4. Tickets
    const ticketEntries = (issues || []).map((issue) => ({
      id: `tkt-${issue.id}`,
      group: 'Tickets',
      label: `${issue.id} — ${issue.title}`,
      sub: `${issue.location} · ${issue.assignedRole} · ${issue.status}`,
      priority: issue.priority,
      action: () => onSelectTicket(issue.id),
    }));

    const all = [...navEntries, ...quickEntries, ...roleEntries, ...ticketEntries];
    if (!q) {
      return [...navEntries, ...quickEntries, ...roleEntries.slice(0, 4), ...ticketEntries.slice(0, 5)];
    }
    return all
      .filter((item) => `${item.group} ${item.label} ${item.sub}`.toLowerCase().includes(q))
      .slice(0, 14);
  }, [query, issues, onNavigate, onOpenRewards, onChangeRole, onSelectTicket, onSimulateSla, onLaunchScenario, onResetDemo]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, items, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#090f1d]/95 shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-emerald-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a tab, ticket (CP-2026-109), authority role, or demo action..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/[0.04] p-1 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No matching commands or tickets found.
            </div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    isSelected
                      ? 'bg-emerald-500/15 border border-emerald-500/35 text-slate-100'
                      : 'border border-transparent text-slate-300 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.priority ? (
                      <PriorityBadge priority={item.priority} />
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-300">
                        {Icon && <Icon className="h-3.5 w-3.5" />}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-100">
                        {item.label}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">{item.sub}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      {item.group}
                    </span>
                    {isSelected && <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#060a13]/80 px-4 py-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                ↵
              </kbd>{' '}
              Execute
            </span>
            <span>
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                Esc
              </kbd>{' '}
              Close
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-emerald-400/80">
            <Command className="h-3 w-3" /> K Command Center
          </span>
        </div>
      </div>
    </div>
  );
}
