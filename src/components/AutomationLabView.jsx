import React, { useState } from 'react';
import {
  Activity,
  Bot,
  FileText,
  FlaskConical,
  Play,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { PRIORITIES, evaluateRules, parseIntake } from '../lib/agentEngine.js';
import { CategoryBadge, PriorityBadge } from './StatusBadges.jsx';

const DRY_RUN_PRESETS = [
  'Snake in hostel room 204',
  'There is a monster in my hostel room',
  'Sparking switchboard in Hostel B corridor',
  'Broken fan regulator in hostel room 214',
];

export default function AutomationLabView({
  state,
  onUpdateRule,
  onOpenDocument,
}) {
  const [dryRunText, setDryRunText] = useState(
    'Smoke and sparking switchboard near Hostel C 1st floor study room!'
  );

  const runEval = (text) => {
    const parsed = parseIntake({ title: text, description: text });
    const decision = evaluateRules(
      { title: text, description: text, location: parsed.building },
      state.rules
    );
    return { parsed, decision };
  };

  const [dryRunResult, setDryRunResult] = useState(() =>
    runEval('Smoke and sparking switchboard near Hostel C 1st floor study room!')
  );

  const handleDryRun = (e) => {
    e?.preventDefault();
    setDryRunResult(runEval(dryRunText));
  };

  const applyPreset = (text) => {
    setDryRunText(text);
    setDryRunResult(runEval(text));
  };

  const sortedRules = [...state.rules].sort((a, b) => {
    const weight = { P1: 1, P2: 2, P3: 3, P4: 4 };
    const diff = (weight[a.priority] || 4) - (weight[b.priority] || 4);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });

  return (
    <div className="space-y-6">
      {/* Interactive Dry-Run Rule Engine Playground */}
      <div className="glass-card rounded-2xl border-cyan-500/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/15 text-cyan-300">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">Dry-Run Rule Engine Playground</h2>
              <p className="text-xs text-slate-400">
                Test any campus phrase live to inspect which IF/THEN rule fires — zero side effects
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DRY_RUN_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className="btn-ghost rounded-lg px-2.5 py-1 text-[11px] font-medium"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleDryRun} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={dryRunText}
            onChange={(e) => {
              setDryRunText(e.target.value);
              setDryRunResult(runEval(e.target.value));
            }}
            placeholder="Try: 'Snake in hostel', 'Monster in my room', or 'Broken fan regulator'..."
            className="inset-control flex-1 rounded-xl px-4 py-2.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs"
          >
            <Play className="h-3.5 w-3.5" />
            Evaluate Rules
          </button>
        </form>

        {dryRunResult && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-[#080D18]/90 p-4 md:grid-cols-4">
            <div>
              <span className="text-[11px] text-slate-400">Fired Rule ID</span>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-sm font-bold text-indigo-300">
                  {dryRunResult.decision.ruleMatched.id}
                </span>
                {dryRunResult.decision.safetyPresenceGuardFired && (
                  <span className="inline-flex items-center gap-1 rounded border border-rose-500/45 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                    <ShieldAlert className="h-3 w-3" /> Safety-First Guard
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {dryRunResult.decision.ruleMatched.name}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Category &amp; Priority</span>
              <div className="mt-1 flex items-center gap-2">
                <CategoryBadge category={dryRunResult.decision.category} />
                <PriorityBadge priority={dryRunResult.decision.priority} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Zone: {dryRunResult.parsed.building}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">SLA &amp; Authority Chain</span>
              <p className="mt-1 text-xs font-bold text-white">
                {dryRunResult.decision.assignedRole}
                {dryRunResult.decision.ccRoles?.length > 0 && (
                  <span className="ml-1.5 text-[11px] font-normal text-rose-300">
                    (+ CC: {dryRunResult.decision.ccRoles.join(', ')})
                  </span>
                )}
              </p>
              <p className="font-mono text-xs text-amber-300">
                {dryRunResult.decision.slaHours}h SLA Target
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Matched Keywords</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {dryRunResult.decision.ruleMatched.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded border border-cyan-500/35 bg-cyan-500/12 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* IF/THEN Rule Matrix */}
      <div className="glass-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-white">
                IF/THEN Automation Rule Matrix (Priority-Ordered)
              </h3>
              <p className="text-xs text-slate-400">
                Toggle rules or adjust Priority &amp; SLA hours — immediately affects Dry-Run &amp; AI Intake
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-3">Eval Order &amp; Rule</th>
                <th className="pb-3 pr-3">Condition</th>
                <th className="pb-3 pr-3">Priority</th>
                <th className="pb-3 pr-3">SLA (hrs)</th>
                <th className="pb-3 pr-3">Escalation Chain</th>
                <th className="pb-3 text-right">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {sortedRules.map((rule, idx) => (
                <tr key={rule.id} className={!rule.enabled ? 'opacity-45' : ''}>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        Priority #{idx + 1}
                      </span>
                      <span className="font-mono font-bold text-indigo-300">{rule.id}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-slate-100">{rule.name}</div>
                  </td>
                  <td className="py-3 pr-3 max-w-xs text-slate-300">{rule.conditionLabel}</td>
                  <td className="py-3 pr-3">
                    <select
                      value={rule.priority}
                      onChange={(e) => onUpdateRule(rule.id, { priority: e.target.value })}
                      className="inset-control rounded-lg px-2 py-1 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p} className="bg-[#090F1D]">
                          {p}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-3">
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={rule.slaHours}
                      onChange={(e) =>
                        onUpdateRule(rule.id, {
                          slaHours: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="inset-control w-16 rounded-lg px-2 py-1 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {rule.escalationChain.map((role, rIdx) => (
                        <React.Fragment key={role}>
                          <span className="rounded border border-white/10 bg-[#080D18] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {role}
                          </span>
                          {rIdx < rule.escalationChain.length - 1 && (
                            <span className="text-slate-600">&rarr;</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      disabled={rule.id === 'RULE-007'}
                      onClick={() => onUpdateRule(rule.id, { enabled: !rule.enabled })}
                      aria-label={`Toggle ${rule.id}`}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition ${
                        rule.enabled
                          ? 'border-emerald-400/50 bg-emerald-500/80 shadow-[0_0_12px_-2px_rgba(16,185,129,0.65)]'
                          : 'border-white/15 bg-slate-800'
                      } disabled:opacity-40`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                          rule.enabled ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Document Center + Vertical Automation Activity Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Document Center */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Automated Document Center</h3>
            </div>
            <span className="font-mono text-xs text-slate-400">{state.documents.length} generated</span>
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {state.documents.map((doc) => {
              const isEsc = doc.docType === 'ESCALATION_MEMO';
              const isReq = doc.docType === 'REQUISITION_SLIP';
              return (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-3 transition hover:border-white/15"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-8 shrink-0 flex-col items-center justify-center rounded-md border font-mono text-[8px] font-bold ${
                        isEsc
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                          : isReq
                          ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                          : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {isEsc ? 'ESC' : isReq ? 'REQ' : 'MEMO'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-cyan-300">
                          {doc.id}
                        </span>
                        <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-slate-300">
                          {doc.docType.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-100">
                        {doc.title}
                      </p>
                      <p className="text-[11px] text-slate-500">To: {doc.toAuthority}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc)}
                    className="btn-ghost shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium"
                  >
                    Open / Print
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Vertical Timeline Activity Log */}
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Automation Activity Log</h3>
            </div>
            <Bot className="h-4 w-4 text-slate-500" />
          </div>
          <div className="relative space-y-4 max-h-80 overflow-y-auto pl-5 pr-1">
            <span
              className="absolute left-2 top-2 bottom-2 w-px bg-white/10"
              aria-hidden="true"
            />
            {state.activityLog.map((entry) => {
              const dotColor =
                entry.type === 'escalation'
                  ? 'bg-rose-400'
                  : entry.type === 'booking'
                  ? 'bg-cyan-400'
                  : entry.type === 'verification' || entry.type === 'resolution'
                  ? 'bg-emerald-400'
                  : 'bg-indigo-400';

              return (
                <div key={entry.id} className="relative">
                  <span
                    className={`absolute -left-[17px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#090F1D] ${dotColor}`}
                  />
                  <div className="rounded-xl border border-white/[0.07] bg-[#080D18]/85 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100">{entry.title}</span>
                      <span className="font-mono text-[10px] text-slate-500 shrink-0">
                        {new Date(entry.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-400">{entry.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
