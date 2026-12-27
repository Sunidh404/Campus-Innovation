import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileText,
  FlaskConical,
  GitMerge,
  GraduationCap,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  Utensils,
  Zap,
} from 'lucide-react';
import { QUICK_LOCATION_CHIPS, SAMPLE_SCENARIOS } from '../data/seedData.js';
import {
  analyzePhotoWithAI,
  runDeterministicPipeline,
  runHybridTriage,
} from '../lib/agentEngine.js';
import { validateSubmissionAntiSpam } from '../lib/antiSpam.js';
import { compressImageFile } from '../lib/imageUtils.js';
import { CategoryBadge, EngineModePill, PriorityBadge } from './StatusBadges.jsx';
import { DocumentActions } from './DocumentPreviewModal.jsx';

const LOCATION_ICONS = {
  Hostel: Building2,
  Mess: Utensils,
  'Academic Block': GraduationCap,
  Lab: FlaskConical,
  Library: BookOpen,
  'Campus Road': MapPin,
};

export default function SubmitIssueView({
  state,
  simpleView = false,
  prefillScenario,
  onClearPrefill,
  onCreateIssue,
  onUpvoteDuplicate,
  onUpdateInstitution,
  onAiStatusUpdate,
  onNotify,
  onNavigate,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [reporterName, setReporterName] = useState(state.userProfile.name || 'Ishita Sharma');
  const [reporterBranch, setReporterBranch] = useState(state.userProfile.branch || 'CSE');
  const [reporterHostel, setReporterHostel] = useState('Hostel B');
  const [showDetails, setShowDetails] = useState(false);
  const [traceExpanded, setTraceExpanded] = useState(true);

  const [photo, setPhoto] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoAnalysis, setPhotoAnalysis] = useState(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [triageResult, setTriageResult] = useState(null);
  const [submittedMode, setSubmittedMode] = useState(null);
  const [spamBlockedMsg, setSpamBlockedMsg] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldownSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (prefillScenario) {
      if (prefillScenario.title !== undefined) setTitle(prefillScenario.title);
      if (prefillScenario.description !== undefined) setDescription(prefillScenario.description);
      if (prefillScenario.location !== undefined) setLocation(prefillScenario.location);
      setTriageResult(null);
      setSubmittedMode(null);
      setActiveStep(0);
      onClearPrefill?.();
    }
  }, [prefillScenario, onClearPrefill]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const applyScenario = (scen) => {
    setTitle(scen.title);
    setDescription(scen.description);
    setLocation(scen.location);
    setTriageResult(null);
    setSubmittedMode(null);
    setSpamBlockedMsg('');
    setActiveStep(0);
  };

  const handleImageSelection = async (file) => {
    if (!file) return;
    setIsCompressing(true);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1024, quality: 0.7 });
      setPhoto(compressed);
      setPhotoAnalysis(null);
      onNotify?.(
        `Photo compressed cleanly (${compressed.width}×${compressed.height}, ${compressed.sizeKB} KB)`,
        'info'
      );
    } catch (err) {
      onNotify?.(err.message || 'Could not process selected image.', 'warn');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleImageSelection(file);
  };

  const handleRemovePhoto = () => {
    setPhoto(null);
    setPhotoAnalysis(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleAnalyzePhoto = async () => {
    if (!photo) return;
    setIsAnalyzingPhoto(true);
    const res = await analyzePhotoWithAI({
      imageBase64: photo.base64,
      imageMimeType: photo.mimeType,
      location,
      description,
      institutionName: state.institutionName,
    });
    setIsAnalyzingPhoto(false);

    if (res.mode === 'gemini' && res.ok) {
      onAiStatusUpdate?.('gemini');
      setPhotoAnalysis(res);
      if (res.title) setTitle(res.title);
      if (res.formalSummary || res.visibleEvidenceSummary) {
        setDescription(res.formalSummary || res.visibleEvidenceSummary);
      }
      onNotify?.(
        `Gemini Vision scanned photo in ${res.triageMs}ms (${res.category} · ${res.priority})`,
        'success'
      );
    } else {
      onAiStatusUpdate?.('deterministic');
      const fallbackInfo = {
        mode: 'deterministic',
        fallbackReason: res.fallbackReason || 'Smart Rule Fallback active',
        triageMs: res.triageMs || 1,
        visibleEvidenceSummary: 'Photo attached for facilities review (Smart Rule Fallback active).',
      };
      setPhotoAnalysis(fallbackInfo);
      if (!title.trim() && location) {
        setTitle(`${location} issue with photo evidence`);
      }
      onNotify?.(res.fallbackReason || 'Smart Rule Fallback active — add a short note & submit!', 'warn');
    }
  };

  const handleToggleVoice = () => {
    if (!speechSupported) return;
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event?.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        setDescription((prev) => (prev.trim() ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()));
        if (!title.trim()) {
          const shortTitle = transcript.trim().split(' ').slice(0, 8).join(' ');
          setTitle(shortTitle);
        }
        onNotify?.('Voice captured into complaint details.', 'success');
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      onNotify?.('Voice capture stopped or mic permission denied.', 'warn');
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const animateSteps = async () => {
    for (let s = 1; s <= 5; s++) {
      setActiveStep(s);
      await new Promise((r) => setTimeout(r, 110));
    }
  };

  const buildInputPayload = () => {
    const cleanDesc =
      description.trim() ||
      photoAnalysis?.visibleEvidenceSummary ||
      (photo ? `Visual issue reported at ${location || 'Campus'} with attached photo evidence.` : '');
    const cleanTitle =
      title.trim() ||
      photoAnalysis?.title ||
      (cleanDesc ? cleanDesc.split(/[.!?]/)[0].slice(0, 64) : `${location || 'Campus'} Issue Report`);

    return {
      title: cleanTitle,
      description: cleanDesc || cleanTitle,
      location: location.trim(),
      reporterName,
      reporterBranch,
      reporterHostel,
      photoDataUrl: photo?.dataUrl || '',
      imageBase64: photo?.base64 || '',
      imageMimeType: photo?.mimeType || 'image/jpeg',
      visibleEvidenceSummary: photoAnalysis?.visibleEvidenceSummary || '',
    };
  };

  const canSubmit = Boolean(title.trim() || description.trim() || photo);

  const handlePreview = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    const payload = buildInputPayload();
    setIsRunning(true);
    setSubmittedMode(null);
    setActiveStep(1);
    const result = runDeterministicPipeline(
      payload,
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
    if (!canSubmit) return;
    setSpamBlockedMsg('');

    const payload = buildInputPayload();
    const spamCheck = validateSubmissionAntiSpam(
      {
        title: title.trim() || payload.title,
        description: description.trim() || payload.description,
        hasPhoto: Boolean(photo),
      },
      state.userProfile?.recentSubmissionTimes || []
    );

    if (!spamCheck.ok) {
      setSpamBlockedMsg(spamCheck.message);
      if (spamCheck.cooldownSeconds > 0) {
        setCooldownSeconds(spamCheck.cooldownSeconds);
      }
      onNotify?.(spamCheck.message, 'warn');
      return;
    }

    if (!title.trim()) setTitle(payload.title);
    if (!description.trim()) setDescription(payload.description);

    setIsRunning(true);
    setSubmittedMode(null);
    setActiveStep(1);

    const [result] = await Promise.all([
      runHybridTriage(
        payload,
        state.issues,
        state.rules,
        state.institutionName
      ),
      animateSteps(),
    ]);

    onAiStatusUpdate?.(result.mode === 'gemini' ? 'gemini' : 'deterministic');
    setTriageResult(result);
    setIsRunning(false);

    if (result.duplicate.isDuplicate) {
      setSubmittedMode('duplicate-prompt');
    } else {
      onCreateIssue(
        {
          title: result.suggestedTitle || payload.title,
          description: payload.description,
          reporterName,
          reporterBranch,
          reporterHostel,
          photoDataUrl: photo?.dataUrl || '',
        },
        result
      );
      setSubmittedMode('submitted');
    }
  };

  const handleForceNewSubmit = () => {
    if (!triageResult) return;
    const payload = buildInputPayload();
    const spamCheck = validateSubmissionAntiSpam(
      {
        title: title.trim() || payload.title,
        description: description.trim() || payload.description,
        hasPhoto: Boolean(photo),
      },
      state.userProfile?.recentSubmissionTimes || []
    );
    if (!spamCheck.ok) {
      setSpamBlockedMsg(spamCheck.message);
      if (spamCheck.cooldownSeconds > 0) setCooldownSeconds(spamCheck.cooldownSeconds);
      onNotify?.(spamCheck.message, 'warn');
      return;
    }
    onCreateIssue(
      {
        title: triageResult.suggestedTitle || payload.title,
        description: payload.description,
        reporterName,
        reporterBranch,
        reporterHostel,
        photoDataUrl: photo?.dataUrl || '',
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
    { num: 1, title: 'Intake Parser', desc: 'Vision & Signals' },
    { num: 2, title: 'Duplicate Check', desc: 'Jaccard >= 0.35' },
    { num: 3, title: 'Rule & SLA', desc: 'Priority & Chain' },
    { num: 4, title: 'Auto-Dispatch', desc: 'Alerts Armed' },
    { num: 5, title: 'Formal Memo', desc: 'PDF Letterhead' },
  ];

  const isUrgentSentiment =
    triageResult?.parsed?.sentiment &&
    (triageResult.parsed.sentiment.includes('Urgent') ||
      triageResult.parsed.sentiment.includes('Critical') ||
      triageResult.parsed.sentiment.includes('Alarmed'));

  return (
    <div className={`grid grid-cols-1 gap-6 ${simpleView ? 'max-w-3xl mx-auto' : 'xl:grid-cols-12'}`}>
      {/* Left: Capture & Intake Studio */}
      <div className={`${simpleView ? '' : 'xl:col-span-5'} space-y-4`}>
        <div className="glass-card rounded-2xl border-emerald-500/25 p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Zap className="h-3 w-3" /> 10-Sec Quick Report
              </span>
              <h2 className="mt-1.5 text-base font-extrabold tracking-tight text-white">
                Snap, Tap Location &amp; Submit
              </h2>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Camera className="h-4 w-4" />
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* (a) Photo Upload / Mobile Camera */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageSelection(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleImageSelection(e.target.files?.[0])}
              />

              {!photo ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`rounded-xl border-2 border-dashed p-5 text-center transition ${
                    isDragging
                      ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_24px_-6px_rgba(6,182,212,0.5)]'
                      : 'border-white/15 bg-[#080D18]/80 hover:border-cyan-500/45'
                  }`}
                >
                  {isCompressing ? (
                    <div className="flex items-center justify-center gap-2 py-3 text-xs text-cyan-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Compressing photo safely (max 1024px JPEG)...
                    </div>
                  ) : (
                    <>
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                        <ImagePlus className="h-5 w-5" />
                      </div>
                      <p className="mt-2 text-xs font-semibold text-slate-200">
                        Drop photo evidence here for Gemini Vision AI
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Optional · Auto-compressed client-side to safe JPEG
                      </p>
                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="btn-ghost inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                        >
                          <ImagePlus className="h-3.5 w-3.5 text-cyan-400" />
                          Upload Image
                        </button>
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          Mobile Camera
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 rounded-xl border border-white/15 bg-[#080D18]/90 p-3">
                  <div className="group relative overflow-hidden rounded-lg border border-white/10 bg-black/40">
                    <img
                      src={photo.dataUrl}
                      alt="Uploaded campus issue preview"
                      className="max-h-56 w-full object-cover"
                    />

                    {/* Laser Scan Sweep during Gemini Vision AI Scan */}
                    {isAnalyzingPhoto && (
                      <div className="absolute inset-0 bg-cyan-950/35 backdrop-blur-[1px]">
                        <div className="vision-scan-line" />
                        <span className="absolute top-2.5 left-2.5 rounded-md border border-cyan-400/40 bg-[#060A13]/85 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                          SCANNING VISUAL EVIDENCE...
                        </span>
                      </div>
                    )}

                    <span className="absolute bottom-2 left-2 rounded-md border border-white/10 bg-[#060A13]/85 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {photo.width}×{photo.height} · {photo.sizeKB} KB
                    </span>

                    <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-90 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="rounded-lg border border-white/15 bg-[#060A13]/85 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:text-white"
                      >
                        Retake
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/85 px-2 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isAnalyzingPhoto}
                    onClick={handleAnalyzePhoto}
                    className="btn-primary inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs disabled:opacity-50"
                  >
                    {isAnalyzingPhoto ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Analyzing Photo with Gemini AI...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Analyze Photo with AI
                      </>
                    )}
                  </button>

                  {photoAnalysis && (
                    <div
                      className={`rounded-lg border p-2.5 text-xs ${
                        photoAnalysis.mode === 'gemini'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                          : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold">
                          {photoAnalysis.mode === 'gemini'
                            ? `Gemini Vision (${photoAnalysis.confidence || 90}% confidence)`
                            : 'Smart Rule Fallback'}
                        </span>
                        <span className="font-mono text-[10px] opacity-80">
                          {photoAnalysis.triageMs}ms
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] opacity-90">
                        {photoAnalysis.visibleEvidenceSummary || photoAnalysis.fallbackReason}
                      </p>
                      {photoAnalysis.hazardDetected && (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                          <ShieldAlert className="h-3 w-3" /> Hazard Detected
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* (b) One-tap Location Chips */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                One-Tap Location
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LOCATION_CHIPS.map((chip) => {
                  const selected = location.toLowerCase().startsWith(chip.toLowerCase());
                  const ChipIcon = LOCATION_ICONS[chip] || MapPin;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setLocation(chip)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        selected
                          ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200 shadow-[0_0_12px_-4px_rgba(16,185,129,0.5)]'
                          : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <ChipIcon className="h-3 w-3 text-cyan-400" />
                      {chip}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Specific room/floor (e.g., Hostel B - 2nd Floor)"
                className="inset-control mt-2 w-full rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Quick Complaint Input + Animated Web Speech Voice Button */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-300">
                  What&apos;s the issue?{' '}
                  <span className="text-slate-500 font-normal">(or Voice / Photo AI)</span>
                </label>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      isListening
                        ? 'border-rose-500/70 bg-rose-500/20 text-rose-200 shadow-[0_0_14px_-2px_rgba(244,63,94,0.6)]'
                        : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-3 w-3" />
                        <span className="flex h-3 items-center gap-0.5">
                          <span className="voice-wave-bar h-2.5 w-0.5 rounded-full bg-rose-300" />
                          <span
                            className="voice-wave-bar h-3 w-0.5 rounded-full bg-rose-300"
                            style={{ animationDelay: '0.15s' }}
                          />
                          <span
                            className="voice-wave-bar h-2 w-0.5 rounded-full bg-rose-300"
                            style={{ animationDelay: '0.3s' }}
                          />
                        </span>
                        Listening...
                      </>
                    ) : (
                      <>
                        <Mic className="h-3 w-3" />
                        Voice Input
                      </>
                    )}
                  </button>
                )}
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short title (auto-filled by Photo AI or quick note)"
                className="inset-control mb-2 w-full rounded-xl px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />

              <div className="relative">
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe quickly in plain English (e.g., 'Sparking switchboard near room 214, urgent fire hazard')..."
                  className="inset-control w-full rounded-xl px-3.5 py-2 pb-6 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
                <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[10px] text-slate-500">
                  {description.length} chars
                </span>
              </div>
            </div>

            {/* Collapsible Reporter & 1-Click Judge Scenarios */}
            <div className="flex items-center justify-between text-[11px]">
              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-slate-400 hover:text-cyan-300"
              >
                {showDetails ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
                Reporter Details &amp; 1-Click Demo Scenarios
              </button>
            </div>

            {showDetails && (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#080D18]/80 p-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Reporter</label>
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1526] px-2 py-1 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Branch</label>
                    <input
                      type="text"
                      value={reporterBranch}
                      onChange={(e) => setReporterBranch(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1526] px-2 py-1 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Hostel</label>
                    <input
                      type="text"
                      value={reporterHostel}
                      onChange={(e) => setReporterHostel(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1526] px-2 py-1 text-xs text-slate-200"
                    />
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    1-Click Judge Scenarios
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_SCENARIOS.map((scen) => (
                      <button
                        key={scen.id}
                        type="button"
                        onClick={() => applyScenario(scen)}
                        className="rounded-lg border border-white/10 bg-[#0D1526] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-cyan-500/50"
                      >
                        {scen.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Anti-Spam Shield Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-[11px] text-emerald-200">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                Anti-Spam Shield Active · Rate-Limited · Fake Reports = XP Clawback &amp; Merch Ban (3 Strikes)
              </span>
              <span className="rounded bg-[#080D18] px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                Audit-Tracked · +20 XP (Revocable if Fake)
              </span>
            </div>

            {spamBlockedMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/50 bg-rose-950/40 p-3 text-xs text-rose-200">
                <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div>
                  <p className="font-bold text-rose-300">Submission Blocked by Anti-Spam Shield</p>
                  <p className="mt-0.5">
                    {cooldownSeconds > 0
                      ? `Anti-Spam Cooldown: Wait ${cooldownSeconds}s before next report.`
                      : spamBlockedMsg}
                  </p>
                </div>
              </div>
            )}

            {/* (c) One-Click Submit */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {!simpleView && (
                <button
                  type="button"
                  disabled={isRunning || !canSubmit}
                  onClick={handlePreview}
                  className="btn-ghost inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold disabled:opacity-40"
                >
                  <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                  Preview
                </button>
              )}

              <button
                type="submit"
                disabled={isRunning || !canSubmit || cooldownSeconds > 0}
                className="btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm disabled:opacity-40"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running AI Triage...
                  </>
                ) : cooldownSeconds > 0 ? (
                  <>Wait {cooldownSeconds}s (Cooldown)</>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Report Now
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Simple View Compact Confirmation */}
        {simpleView && triageResult && (
          <div className="glass-card rounded-2xl border-emerald-500/35 p-5 space-y-3">
            {triageResult.duplicate.isDuplicate && submittedMode === 'duplicate-prompt' ? (
              <div className="space-y-3">
                <p className="text-xs font-bold text-amber-300">
                  Similar open report found ({triageResult.duplicate.bestMatch.issue.id}: &ldquo;
                  {triageResult.duplicate.bestMatch.issue.title}&rdquo;)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleMergeDuplicate}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Merge &amp; Upvote (+25 XP)
                  </button>
                  <button
                    type="button"
                    onClick={handleForceNewSubmit}
                    className="btn-ghost rounded-lg px-3 py-2 text-xs"
                  >
                    Submit as New Ticket
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {triageResult.ticketId}
                    </span>
                    <PriorityBadge priority={triageResult.decision.priority} />
                    <CategoryBadge category={triageResult.decision.category} />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    Triaged in {triageResult.triageMs}ms
                  </span>
                </div>
                <p className="text-xs text-slate-300">{triageResult.aiReasoning}</p>
                <p className="text-xs text-slate-400">
                  Assigned to <strong className="text-slate-200">{triageResult.decision.assignedRole}</strong> · SLA{' '}
                  <span className="font-mono">{triageResult.decision.slaHours}h</span>
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: Connected 5-Step Agentic Workflow Pipeline */}
      {!simpleView && (
        <div className="xl:col-span-7 space-y-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">5-Step Agentic Workflow Pipeline</h3>
                <p className="text-xs text-slate-400">
                  Multimodal Vision + deterministic SLA routing &amp; official letterhead memo
                </p>
              </div>
              {triageResult && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-[#080D18] px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-300">
                    {triageResult.triageMs}ms
                  </span>
                  <EngineModePill mode={triageResult.engineMode} />
                </div>
              )}
            </div>

            {/* Connected 5-Node Stepper */}
            <div className="relative grid grid-cols-5 gap-2">
              {stepsMeta.map((step, index) => {
                const reached = activeStep >= step.num;
                const isCurrent = isRunning && activeStep === step.num;
                return (
                  <div key={step.num} className="relative">
                    {index < stepsMeta.length - 1 && (
                      <div
                        className={`hidden sm:block absolute top-4 -right-2 w-2 h-0.5 z-0 ${
                          activeStep > step.num ? 'bg-emerald-400/70' : 'bg-white/10'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className={`relative z-10 rounded-xl border p-2.5 transition ${
                        isCurrent
                          ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400/25'
                          : reached
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-white/[0.06] bg-[#080D18]/70 opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            reached ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          0{step.num}
                        </span>
                        {reached && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                      </div>
                      <p className="mt-1 text-[11px] font-bold text-slate-100 truncate">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400 leading-tight truncate">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {!triageResult && !isRunning && (
              <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-[#080D18]/60 p-8 text-center">
                <Sparkles className="mx-auto h-7 w-7 text-cyan-400/75" />
                <p className="mt-2 text-sm font-semibold text-slate-200">
                  Upload a photo, tap a location chip, or speak your complaint
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Runs Gemini Multimodal Flash when configured, with zero-failure Smart Rule Fallback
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
                            Step 2 Duplicate Match ({Math.round(triageResult.duplicate.bestMatch.similarity * 100)}% Similarity)
                          </p>
                          <p className="mt-1 text-sm font-semibold text-white">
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
                            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs"
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                            Merge &amp; Upvote (+25 XP)
                          </button>
                          <button
                            type="button"
                            onClick={handleForceNewSubmit}
                            className="btn-ghost rounded-lg px-3 py-2 text-xs font-medium"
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
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/12 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-emerald-100">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>
                        Ticket <span className="font-mono font-bold">{triageResult.ticketId}</span> created in{' '}
                        <strong className="font-mono">{triageResult.triageMs}ms</strong>, dispatched to{' '}
                        <strong>{triageResult.decision.assignedRole}</strong> (+20 XP)!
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
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/12 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-cyan-100">
                      <GitMerge className="h-4 w-4 text-cyan-400" />
                      <span>
                        Clustered onto {triageResult.duplicate.bestMatch.issue.id}! Ticket spam prevented and{' '}
                        <strong>+25 Civic Karma XP</strong> awarded.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('issues')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-cyan-200"
                    >
                      View Ticket <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Safety-First Guard Badge + AI Reasoning */}
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3 text-xs text-slate-200">
                  {triageResult.decision.safetyPresenceGuardFired && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/45 bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                      <ShieldAlert className="h-3 w-3" />
                      Safety-First Guard
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                    AI Reasoning ({triageResult.confidence || 90}%)
                  </span>
                  <span className="flex-1">{triageResult.aiReasoning}</span>
                </div>

                {/* Step 1 & Step 3 Details */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      Step 1 · Intake &amp; Vision Parser
                    </p>
                    <div className="mt-2.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Category:</span>
                        <CategoryBadge category={triageResult.decision.category} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Building:</span>
                        <span className="font-semibold text-slate-100">{triageResult.parsed.building}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Sentiment:</span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            isUrgentSentiment
                              ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                              : 'border-white/10 bg-white/[0.04] text-amber-300'
                          }`}
                        >
                          {triageResult.parsed.sentiment}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Visual Evidence:</span>
                        <p className="mt-0.5 text-[11px] text-slate-300">
                          {triageResult.visibleEvidenceSummary}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      Step 3 · Rule &amp; SLA Router
                    </p>
                    <div className="mt-2.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Rule Fired:</span>
                        <span className="rounded bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 font-mono font-bold text-indigo-300">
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
                        <span className="font-semibold text-slate-100">{triageResult.decision.assignedRole}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Escalation Chain:</span>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1">
                          {triageResult.decision.escalationChain.map((role, idx) => (
                            <React.Fragment key={role}>
                              <span
                                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                                  idx === 0
                                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                                    : 'border-white/10 bg-white/[0.04] text-slate-300'
                                }`}
                              >
                                {role}
                              </span>
                              {idx < triageResult.decision.escalationChain.length - 1 && (
                                <span className="text-slate-600">&rarr;</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Terminal Explainable Decision Trace + Step 4 Notifications */}
                <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/90 p-4">
                  <button
                    type="button"
                    onClick={() => setTraceExpanded((v) => !v)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      Explainable Decision Trace &amp; Step 4 Automated Dispatches
                    </p>
                    {traceExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </button>

                  {traceExpanded && (
                    <>
                      <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#060A13] p-3 font-mono text-[11px] text-slate-300 space-y-1.5">
                        {triageResult.decision.reasoningTrace.map((line, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-400">&gt;</span>
                            <span>{line}</span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {triageResult.notifications.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-lg border border-white/[0.06] bg-[#0D1526]/80 p-2.5 text-[11px]"
                          >
                            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                              <Bell className="h-3 w-3 text-cyan-400" />
                              {n.channel}
                            </div>
                            <p className="mt-1 text-slate-400">{n.recipient}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Step 5 Document */}
                <div className="rounded-xl border border-white/[0.08] bg-[#080D18]/85 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-cyan-400" />
                    <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      Step 5 · Auto-Generated Formal Complaint Letter
                    </p>
                  </div>
                  <DocumentActions
                    doc={triageResult.document}
                    institutionName={state.institutionName}
                    onUpdateInstitution={onUpdateInstitution}
                    onNotify={onNotify}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
