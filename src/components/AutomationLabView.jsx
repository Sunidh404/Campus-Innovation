import React, { useState } from 'react';
import {
  Activity,
  Bot,
  FileText,
  FlaskConical,
  Play,
  Sliders,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { PRIORITIES, evaluateRules, parseIntake } from '../lib/agentEngine.js';
import { CategoryBadge, PriorityBadge } from './StatusBadges.jsx';

export default function AutomationLabView({
  state,
  onUpdateRule,
  onOpenDocument,
}) {
  const [dryRunText, setDryRunText] = useState(
    'Smoke and sparking switchboard near Hostel C 1st floor study room!'
  );
  const [dryRunResult, setDryRunResult] = useState(() => {
    const parsed = parseIntake({ title: 'Smoke and sparking switchboard near Hostel C 1st floor study room!', description: '' });
    return { parsed, decision: evaluateRules({ title: 'Smoke and sparking switchboard near Hostel C 1st floor study room!' }, state.rules) };
  });

  const handleDryRun = (e) => {
    e?.preventDefault();
    const parsed = parseIntake({ title: dryRunText, description: dryRunText });
    const decision = evaluateRules(
      { title: dryRunText, description: dryRunText, location: parsed.building },
      state.rules
    );
    setDryRunResult({ parsed, decision });
  };

  return (
    <div className="space-y-6">
      {/* Top Grid: Dry-Run Rule Tester + Rules Table */}
      <div className="rounded-2xl border border-teal-500/30 bg-[#0f172a] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/15 text-teal-400">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-100">Dry-Run Rule Tester</h2>
              <p className="text-xs text-slate-400">
                Type any campus complaint sentence to test which IF/THEN automation rule fires — zero side effects
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleDryRun} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={dryRunText}
            onChange={(e) => {
              setDryRunText(e.target.value);
              const parsed = parseIntake({ title: e.target.value, description: e.target.value });
              const decision = evaluateRules(
                { title: e.target.value, description: e.target.value, location: parsed.building },
                state.rules
              );
              setDryRunResult({ parsed, decision });
            }}
            placeholder="Try: 'Exam admit card missing' or 'Water cooler dirty in Main Mess'..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 focus:border-teal-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-teal-400"
          >
            <Play className="h-3.5 w-3.5" />
            Evaluate Rules
          </button>
        </form>

        {dryRunResult && (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4 md:grid-cols-4">
            <div>
              <span className="text-[11px] text-slate-400">Fired Rule ID</span>
              <p className="mt-1 font-mono text-sm font-bold text-teal-300">
                {dryRunResult.decision.ruleMatched.id}
              </p>
              <p className="text-[11px] text-slate-400">{dryRunResult.decision.ruleMatched.name}</p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Category &amp; Priority</span>
              <div className="mt-1 flex items-center gap-2">
                <CategoryBadge category={dryRunResult.decision.category} />
                <PriorityBadge priority={dryRunResult.decision.priority} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Location: {dryRunResult.parsed.building}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">SLA &amp; Assigned Role</span>
              <p className="mt-1 text-xs font-bold text-slate-100">
                {dryRunResult.decision.assignedRole}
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
                    className="rounded border border-teal-500/30 bg-teal-500/10 px-1.5 py-0.5 font-mono text-[10px] text-teal-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editable IF/THEN Rules Engine Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                Live IF/THEN Automation Rules (Editable)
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
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="pb-3 pr-3">Eval Order &amp; Rule</th>
                <th className="pb-3 pr-3">Condition</th>
                <th className="pb-3 pr-3">Priority</th>
                <th className="pb-3 pr-3">SLA (hrs)</th>
                <th className="pb-3 pr-3">Escalation Chain</th>
                <th className="pb-3 text-right">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {[...state.rules]
                .sort((a, b) => {
                  const weight = { P1: 1, P2: 2, P3: 3, P4: 4 };
                  const diff = (weight[a.priority] || 4) - (weight[b.priority] || 4);
                  return diff !== 0 ? diff : a.id.localeCompare(b.id);
                })
                .map((rule, idx) => (
                <tr key={rule.id} className={!rule.enabled ? 'opacity-50' : ''}>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                        Priority #{idx + 1}
                      </span>
                      <span className="font-mono font-bold text-teal-300">{rule.id}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-200">{rule.name}</div>
                  </td>
                  <td className="py-3 pr-3 max-w-xs text-slate-300">{rule.conditionLabel}</td>
                  <td className="py-3 pr-3">
                    <select
                      value={rule.priority}
                      onChange={(e) => onUpdateRule(rule.id, { priority: e.target.value })}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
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
                      className="w-16 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
                    />
                  </td>
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-400">
                    {rule.escalationChain.join(' -> ')}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      disabled={rule.id === 'RULE-007'}
                      onClick={() => onUpdateRule(rule.id, { enabled: !rule.enabled })}
                      className="inline-flex items-center text-slate-300 hover:text-teal-300 disabled:opacity-40"
                      title={rule.id === 'RULE-007' ? 'Fallback rule stays active' : 'Toggle rule'}
                    >
                      {rule.enabled ? (
                        <ToggleRight className="h-6 w-6 text-teal-400" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-slate-500" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Document Center + Live Activity Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Document Center */}
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-teal-400" />
              <h3 className="text-sm font-bold text-slate-100">Automated Document Center</h3>
            </div>
            <span className="text-xs text-slate-400">{state.documents.length} generated</span>
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {state.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-teal-400">{doc.id}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {doc.docType.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-semibold text-slate-200">{doc.title}</p>
                  <p className="text-[11px] text-slate-500">To: {doc.toAuthority}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDocument(doc)}
                  className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-500/50 hover:text-teal-300"
                >
                  Open / Print
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Live Automation Activity Log */}
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-100">Automation Activity Log</h3>
            </div>
            <Bot className="h-4 w-4 text-slate-500" />
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {state.activityLog.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200">{entry.title}</span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-slate-400">{entry.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
