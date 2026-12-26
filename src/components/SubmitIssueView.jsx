import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  CheckCircle2,
  Cpu,
  FileText,
  GitMerge,
  Loader2,
  Send,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import { SAMPLE_SCENARIOS } from '../data/seedData.js';
import { runDeterministicPipeline, runHybridTriage } from '../lib/agentEngine.js';
import { CategoryBadge, EngineModePill, PriorityBadge } from './StatusBadges.jsx';
import { DocumentActions } from './DocumentPreviewModal.jsx';

export default function SubmitIssueView({
  state,
  prefillScenario,
  onClearPrefill,
  onCreateIssue,
  onUpvoteDuplicate,
  onUpdateInstitution,
  onNavigate,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [reporterName, setReporterName] = useState(state.userProfile.name || 'Ishita Sharma');
  const [reporterBranch, setReporterBranch] = useState(state.userProfile.branch || 'CSE');
  const [reporterHostel, setReporterHostel] = useState('Hostel B');

  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [triageResult, setTriageResult] = useState(null);
  const [submittedMode, setSubmittedMode] = useState(null); // null | 'preview' | 'submitted' | 'merged'

  useEffect(() => {
    if (prefillScenario) {
      setTitle(prefillScenario.title);
      setDescription(prefillScenario.description);
      setLocation(prefillScenario.location);
      setTriageResult(null);
      setSubmittedMode(null);
      setActiveStep(0);
      onClearPrefill?.();
    }
  }, [prefillScenario, onClearPrefill]);

  const applyScenario = (scen) => {
    setTitle(scen.title);
    setDescription(scen.description);
    setLocation(scen.location);
    setTriageResult(null);
    setSubmittedMode(null);
    setActiveStep(0);
  };

  const animateSteps = async () => {
    for (let s = 1; s <= 5; s++) {
      setActiveStep(s);
      await new Promise((r) => setTimeout(r, 140));
    }
  };

  const handlePreview = async (e) => {
    e.preventDefault();
    if (!title.trim() && !description.trim()) return;
    setIsRunning(true);
    setSubmittedMode(null);
    setActiveStep(1);
    const result = runDeterministicPipeline(
      { title, description, location, reporterName, reporterBranch, reporterHostel },
      state.issues,
      state.rules,
      state.institutionName
    );
    await animateSteps();
    setTriageResult(result);
    setSubmittedMode('preview');
    setIsRunning(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setIsRunning(true);
    setSubmittedMode(null);
    setActiveStep(1);

    const [result] = await Promise.all([
      runHybridTriage(
        { title, description, location, reporterName, reporterBranch, reporterHostel },
        state.issues,
        state.rules,
        state.institutionName
      ),
      animateSteps(),
    ]);

    setTriageResult(result);
    setIsRunning(false);

    if (result.duplicate.isDuplicate) {
      // Pause for user choice: Merge & Upvote (+25 XP) vs Submit as New Ticket
      setSubmittedMode('duplicate-prompt');
    } else {
      onCreateIssue(
        {
          title: title.trim(),
          description: description.trim(),
          reporterName,
          reporterBranch,
          reporterHostel,
        },
        result
      );
      setSubmittedMode('submitted');
    }
  };

  const handleForceNewSubmit = () => {
    if (!triageResult) return;
    onCreateIssue(
      {
        title: title.trim(),
        description: description.trim(),
        reporterName,
        reporterBranch,
        reporterHostel,
      },
      triageResult
    );
    setSubmittedMode('submitted');
  };

  const handleMergeDuplicate = () => {
    if (!triageResult?.duplicate?.bestMatch?.issue) return;
    onUpvoteDuplicate(triageResult.duplicate.bestMatch.issue.id);
    setSubmittedMode('merged');
  };

  const stepsMeta = [
    { num: 1, title: 'Intake Parser', desc: 'Category, Building & Urgency Signals' },
    { num: 2, title: 'Duplicate Check', desc: 'Token Jaccard Similarity (>= 0.35)' },
    { num: 3, title: 'Rule & SLA Router', desc: 'IF/THEN Priority, Dept & Escalation' },
    { num: 4, title: 'Auto-Notifications', desc: 'Student, Dept & Watchdog Alerts' },
    { num: 5, title: 'Formal Document', desc: 'Printable Institutional Action Memo' },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Natural Language Intake Form */}
      <div className="xl:col-span-5 space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-100">Agentic AI Issue Intake</h2>
              <p className="text-xs text-slate-400">
                Describe any campus problem in plain English — no rigid forms required
              </p>
            </div>
            <Bot className="h-5 w-5 text-teal-400" />
          </div>

          {/* 1-click Sample Scenarios */}
          <div className="mb-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              1-Click Demo Scenarios
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_SCENARIOS.map((scen) => (
                <button
                  key={scen.id}
                  type="button"
                  onClick={() => applyScenario(scen)}
                  className="rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 transition hover:border-teal-500/60 hover:bg-slate-800"
                >
                  {scen.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Issue Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sparking socket in Hostel B 2nd floor corridor"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Detailed Description *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, safety impact, and since when..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Building / Hostel / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Auto-detected if left blank (e.g., Hostel B - 2nd Floor)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Reporter</label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Branch</label>
                <input
                  type="text"
                  value={reporterBranch}
                  onChange={(e) => setReporterBranch(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-400">Hostel</label>
                <input
                  type="text"
                  value={reporterHostel}
                  onChange={(e) => setReporterHostel(e.target.value)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                disabled={isRunning || (!title.trim() && !description.trim())}
                onClick={handlePreview}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700 disabled:opacity-40"
              >
                <Cpu className="h-3.5 w-3.5 text-teal-400" />
                Preview Agent Pipeline
              </button>

              <button
                type="submit"
                disabled={isRunning || !title.trim() || !description.trim()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-40"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running 5-Step Triage...
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Submit & Run Agentic Triage
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right: Live 5-Step Agentic Workflow Trace */}
      <div className="xl:col-span-7 space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-100">
                5-Step Agentic Workflow Trace
              </h3>
              <p className="text-xs text-slate-400">
                Transparent reasoning from unstructured text to SLA routing & formal memo
              </p>
            </div>
            {triageResult && <EngineModePill mode={triageResult.engineMode} />}
          </div>

          {/* Stepper Bar */}
          <div className="grid grid-cols-5 gap-2">
            {stepsMeta.map((step) => {
              const reached = activeStep >= step.num;
              return (
                <div
                  key={step.num}
                  className={`rounded-xl border p-2.5 transition ${
                    reached
                      ? 'border-teal-500/40 bg-teal-500/10'
                      : 'border-slate-800 bg-slate-950/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        reached ? 'text-teal-300' : 'text-slate-500'
                      }`}
                    >
                      STEP 0{step.num}
                    </span>
                    {reached && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-200">{step.title}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400 leading-tight">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {!triageResult && !isRunning && (
            <div className="mt-6 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-teal-400/70" />
              <p className="mt-2 text-sm font-semibold text-slate-300">
                Select a sample scenario or type an issue to inspect the live AI pipeline
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tries Gemini 3.5 Flash-Lite via /api/triage with seamless deterministic rule fallback
              </p>
            </div>
          )}

          {triageResult && (
            <div className="mt-5 space-y-4">
              {/* Duplicate Alert Banner */}
              {triageResult.duplicate.isDuplicate && (
                <div className="rounded-xl border border-amber-500/45 bg-amber-500/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <GitMerge className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                          Step 2 Duplicate Match Detected ({Math.round(triageResult.duplicate.bestMatch.similarity * 100)}% Similarity)
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-100">
                          Matches {triageResult.duplicate.bestMatch.issue.id}: &ldquo;
                          {triageResult.duplicate.bestMatch.issue.title}&rdquo;
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          Matched tokens:{' '}
                          <span className="font-mono text-amber-200">
                            {triageResult.duplicate.bestMatch.matchedTokens.join(', ')}
                          </span>
                        </p>
                      </div>
                    </div>

                    {submittedMode === 'duplicate-prompt' && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleMergeDuplicate}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          Merge &amp; Upvote (+25 XP)
                        </button>
                        <button
                          type="button"
                          onClick={handleForceNewSubmit}
                          className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                        >
                          Submit as New Ticket
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Confirmation Banners */}
              {submittedMode === 'submitted' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>
                      Ticket <span className="font-mono font-bold">{triageResult.ticketId}</span> created, dispatched to{' '}
                      <strong>{triageResult.decision.assignedRole}</strong>, and +20 Civic Karma XP awarded!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('issues')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-emerald-200"
                  >
                    View on Board <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {submittedMode === 'merged' && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-500/40 bg-teal-500/10 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-teal-200">
                    <GitMerge className="h-4 w-4 text-teal-400" />
                    <span>
                      Clustered onto {triageResult.duplicate.bestMatch.issue.id}! Ticket spam prevented and{' '}
                      <strong>+25 Civic Karma XP</strong> awarded.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('issues')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 hover:text-teal-200"
                  >
                    View Ticket <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Step 1 & Step 3 Details */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                    Step 1 · Intake Parser
                  </p>
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Category:</span>
                      <CategoryBadge category={triageResult.decision.category} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Building:</span>
                      <span className="font-medium text-slate-200">{triageResult.parsed.building}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Sentiment:</span>
                      <span className="font-medium text-amber-300">{triageResult.parsed.sentiment}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Urgency Signals:</span>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {triageResult.parsed.urgencySignals.length > 0 ? (
                          triageResult.parsed.urgencySignals.map((sig) => (
                            <span
                              key={sig}
                              className="rounded border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] text-rose-300"
                            >
                              {sig}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">None (routine)</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                    Step 3 · Rule &amp; SLA Router
                  </p>
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Rule Fired:</span>
                      <span className="font-mono font-semibold text-teal-300">
                        {triageResult.decision.ruleMatched.id}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Priority &amp; SLA:</span>
                      <div className="flex items-center gap-1.5">
                        <PriorityBadge priority={triageResult.decision.priority} />
                        <span className="font-mono text-slate-200">{triageResult.decision.slaHours}h</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Assigned To:</span>
                      <span className="font-medium text-slate-200">{triageResult.decision.assignedRole}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Escalation Chain:</span>
                      <p className="mt-1 font-mono text-[11px] text-slate-300">
                        {triageResult.decision.escalationChain.join(' -> ')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reasoning Trace + Step 4 Notifications */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                  Explainable Decision Trace &amp; Step 4 Automated Dispatches
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-300">
                  {triageResult.decision.reasoningTrace.map((line, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-teal-400">&gt;</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {triageResult.notifications.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 text-[11px]"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                        <Bell className="h-3 w-3 text-teal-400" />
                        {n.channel}
                      </div>
                      <p className="mt-1 text-slate-400">{n.recipient}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 5 Document */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-400" />
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                    Step 5 · Auto-Generated Formal Complaint Letter
                  </p>
                </div>
                <DocumentActions
                  doc={triageResult.document}
                  institutionName={state.institutionName}
                  onUpdateInstitution={onUpdateInstitution}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
