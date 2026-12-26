import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  Cpu,
  FileText,
  GitMerge,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsUp,
  Trash2,
  Zap,
} from 'lucide-react';
import { QUICK_LOCATION_CHIPS, SAMPLE_SCENARIOS } from '../data/seedData.js';
import {
  analyzePhotoWithAI,
  runDeterministicPipeline,
  runHybridTriage,
} from '../lib/agentEngine.js';
import { compressImageFile } from '../lib/imageUtils.js';
import { CategoryBadge, EngineModePill, PriorityBadge } from './StatusBadges.jsx';
import { DocumentActions } from './DocumentPreviewModal.jsx';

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

  // Photo state (compressed JPEG)
  const [photo, setPhoto] = useState(null); // { dataUrl, base64, mimeType, width, height, sizeKB, originalName }
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoAnalysis, setPhotoAnalysis] = useState(null);

  // Voice input (Web Speech API)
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
  const [submittedMode, setSubmittedMode] = useState(null); // null | 'preview' | 'submitted' | 'merged' | 'duplicate-prompt'

  useEffect(() => {
    if (prefillScenario) {
      if (prefillScenario.title) setTitle(prefillScenario.title);
      if (prefillScenario.description) setDescription(prefillScenario.description);
      if (prefillScenario.location) setLocation(prefillScenario.location);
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
    setActiveStep(0);
  };

  const handleImageSelection = async (file) => {
    if (!file) return;
    setIsCompressing(true);
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1024, quality: 0.7 });
      setPhoto(compressed);
      setPhotoAnalysis(null);
      onNotify?.(`Photo compressed cleanly (${compressed.width}×${compressed.height}, ${compressed.sizeKB} KB)`);
    } catch (err) {
      onNotify?.(err.message || 'Could not process selected image.');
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
      if (res.title && !title.trim()) setTitle(res.title);
      else if (res.title) setTitle(res.title);
      if (res.formalSummary || res.visibleEvidenceSummary) {
        setDescription(res.formalSummary || res.visibleEvidenceSummary);
      }
      onNotify?.(
        `Gemini Vision scanned photo in ${res.triageMs}ms (${res.category} · ${res.priority})`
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
      onNotify?.(res.fallbackReason || 'Smart Rule Fallback active — add a short note & submit!');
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
        onNotify?.('Voice captured into complaint details.');
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      onNotify?.('Voice capture stopped or mic permission denied.');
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
      await new Promise((r) => setTimeout(r, 120));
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
    const payload = buildInputPayload();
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
    { num: 1, title: 'Intake Parser', desc: 'Vision / Text & Location' },
    { num: 2, title: 'Duplicate Check', desc: 'Jaccard Similarity >= 0.35' },
    { num: 3, title: 'Rule & SLA Router', desc: 'Priority, Dept & Chain' },
    { num: 4, title: 'Auto-Dispatch', desc: 'Alerts & Watchdog' },
    { num: 5, title: 'Formal Memo', desc: 'Printable PDF + Photo' },
  ];

  return (
    <div className={`grid grid-cols-1 gap-6 ${simpleView ? 'max-w-3xl mx-auto' : 'xl:grid-cols-12'}`}>
      {/* Left / Main: 10-Sec Quick Report Form */}
      <div className={`${simpleView ? '' : 'xl:col-span-5'} space-y-4`}>
        <div className="rounded-2xl border border-teal-500/30 bg-[#0f172a] p-5 shadow-xl shadow-slate-950/50">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  <Zap className="h-3 w-3" /> 10-Sec Quick Report
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-slate-100">
                Snap, Tap Location &amp; Submit
              </h2>
            </div>
            <Camera className="h-5 w-5 text-teal-400" />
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
                  className={`rounded-xl border-2 border-dashed p-4 text-center transition ${
                    isDragging
                      ? 'border-teal-400 bg-teal-500/10'
                      : 'border-slate-700/80 bg-slate-950/70 hover:border-teal-500/50'
                  }`}
                >
                  {isCompressing ? (
                    <div className="flex items-center justify-center gap-2 py-3 text-xs text-teal-300">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Compressing photo safely (max 1024px JPEG)...
                    </div>
                  ) : (
                    <>
                      <ImagePlus className="mx-auto h-6 w-6 text-teal-400" />
                      <p className="mt-1.5 text-xs font-semibold text-slate-200">
                        Drop photo evidence here for Gemini Vision AI
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Optional · Auto-compressed client-side
                      </p>
                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-500/50"
                        >
                          <ImagePlus className="h-3.5 w-3.5 text-teal-400" />
                          Upload Image
                        </button>
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          Mobile Camera
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 rounded-xl border border-slate-700 bg-slate-950/90 p-3">
                  <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                    <img
                      src={photo.dataUrl}
                      alt="Uploaded campus issue preview"
                      className="max-h-52 w-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {photo.width}×{photo.height} · {photo.sizeKB} KB
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isAnalyzingPhoto}
                      onClick={handleAnalyzePhoto}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                    >
                      {isAnalyzingPhoto ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Scanning Photo with Gemini AI...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Analyze Photo with AI
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>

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
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                          <ShieldAlert className="h-3 w-3" /> Hazard Detected
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* (b) One-tap Location Chips + Quick Text / Voice */}
            <div>
              <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-teal-400" />
                One-Tap Location
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LOCATION_CHIPS.map((chip) => {
                  const selected = location.toLowerCase().startsWith(chip.toLowerCase());
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setLocation(chip)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        selected
                          ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-teal-500/50'
                      }`}
                    >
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
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            {/* Quick Complaint Input + Web Speech Mic */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  What&apos;s the issue? <span className="text-slate-500">(or use Voice / Photo AI)</span>
                </label>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      isListening
                        ? 'border-rose-500 bg-rose-500/20 text-rose-200 animate-pulse'
                        : 'border-teal-500/40 bg-teal-500/10 text-teal-300 hover:bg-teal-500/20'
                    }`}
                  >
                    {isListening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                    {isListening ? 'Listening...' : 'Voice Input'}
                  </button>
                )}
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short title (auto-filled by Photo AI or quick note)"
                className="mb-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />

              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe quickly in plain English (e.g., 'Sparking switchboard near room 214, urgent fire hazard')..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>

            {/* Optional Reporter / Sample Scenarios */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="text-slate-400 hover:text-teal-300"
              >
                {showDetails ? '− Hide Reporter & Demo Chips' : '+ Reporter Details & 1-Click Demo Scenarios'}
              </button>
            </div>

            {showDetails && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Reporter</label>
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Branch</label>
                    <input
                      type="text"
                      value={reporterBranch}
                      onChange={(e) => setReporterBranch(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">Hostel</label>
                    <input
                      type="text"
                      value={reporterHostel}
                      onChange={(e) => setReporterHostel(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-200"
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
                        className="rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-teal-500/60"
                      >
                        {scen.label}
                      </button>
                    ))}
                  </div>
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-teal-500/50 disabled:opacity-40"
                >
                  <Cpu className="h-3.5 w-3.5 text-teal-400" />
                  Preview
                </button>
              )}

              <button
                type="submit"
                disabled={isRunning || !canSubmit}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-40"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Running AI Triage...
                  </>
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

        {/* Simple View Compact Confirmation & Recent Tracker */}
        {simpleView && triageResult && (
          <div className="rounded-2xl border border-emerald-500/35 bg-[#0f172a] p-5 space-y-3">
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Merge &amp; Upvote (+25 XP)
                  </button>
                  <button
                    type="button"
                    onClick={handleForceNewSubmit}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200"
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
                    <span className="font-mono text-xs font-bold text-teal-300">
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
                  Assigned to <strong className="text-slate-200">{triageResult.decision.assignedRole}</strong> · SLA {triageResult.decision.slaHours}h
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: Live 5-Step Agentic Workflow Trace (Full Dashboard) */}
      {!simpleView && (
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-100">
                  5-Step Agentic Workflow Trace
                </h3>
                <p className="text-xs text-slate-400">
                  Multimodal Vision + deterministic SLA routing &amp; printable memo
                </p>
              </div>
              {triageResult && (
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-teal-300">
                    {triageResult.triageMs}ms
                  </span>
                  <EngineModePill mode={triageResult.engineMode} />
                </div>
              )}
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
                  Upload a photo, tap a location chip, or speak your complaint
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Uses Gemini Multimodal Flash when configured, with zero-failure Smart Rule Fallback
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
                        Ticket <span className="font-mono font-bold">{triageResult.ticketId}</span> created in{' '}
                        <strong>{triageResult.triageMs}ms</strong>, dispatched to{' '}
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

                {/* AI Reasoning Pill */}
                {triageResult.aiReasoning && (
                  <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3 text-xs text-slate-200">
                    <span className="mr-2 inline-flex items-center gap-1 rounded bg-teal-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                      AI Reasoning ({triageResult.confidence || 90}%)
                    </span>
                    {triageResult.aiReasoning}
                  </div>
                )}

                {/* Step 1 & Step 3 Details */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-400">
                      Step 1 · Intake &amp; Vision Parser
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
                        <span className="text-slate-400">Visual Evidence:</span>
                        <p className="mt-0.5 text-[11px] text-slate-300">
                          {triageResult.visibleEvidenceSummary}
                        </p>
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
      )}
    </div>
  );
}
