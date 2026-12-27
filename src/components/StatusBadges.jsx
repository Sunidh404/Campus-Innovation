import React from 'react';
import {
  AlertTriangle,
  Ban,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export function PriorityBadge({ priority }) {
  const styles = {
    P1: 'bg-rose-500/15 text-rose-300 border-rose-500/40 shadow-[0_0_12px_-4px_rgba(244,63,94,0.45)]',
    P2: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    P3: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    P4: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tracking-tight ${
        styles[priority] || styles.P4
      }`}
    >
      {priority === 'P1' && <Flame className="h-3 w-3 text-rose-400" />}
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Open: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    'In Progress': 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    Escalated: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    Resolved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    Verified: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    Cancelled: 'bg-rose-950/50 text-rose-300/80 border-rose-500/25',
  };

  const icons = {
    Open: <Clock className="h-3 w-3" />,
    'In Progress': <Bot className="h-3 w-3" />,
    Escalated: <ShieldAlert className="h-3 w-3" />,
    Resolved: <CheckCircle2 className="h-3 w-3" />,
    Verified: <Sparkles className="h-3 w-3" />,
    Cancelled: <Ban className="h-3 w-3" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        styles[status] || styles.Open
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const styles = {
    Safety: 'bg-rose-950/60 text-rose-200 border-rose-500/25',
    'Exam & Academics': 'bg-indigo-950/60 text-indigo-200 border-indigo-500/25',
    Mess: 'bg-amber-950/60 text-amber-200 border-amber-500/25',
    'Labs & Infra': 'bg-cyan-950/60 text-cyan-200 border-cyan-500/25',
    'Wi-Fi & IT': 'bg-sky-950/60 text-sky-200 border-sky-500/25',
    Hostel: 'bg-slate-800/80 text-slate-200 border-white/10',
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
        styles[category] || styles.Hostel
      }`}
    >
      {category}
    </span>
  );
}

export function EngineModePill({ mode }) {
  const isHybrid = mode && mode.toLowerCase().includes('gemini');
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
        isHybrid
          ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
          : 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
      }`}
    >
      {isHybrid ? <Sparkles className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
      {mode || 'Deterministic Rule Engine'}
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
      <AlertTriangle className="h-2.5 w-2.5 text-amber-400" />
      Sample Demo
    </span>
  );
}
