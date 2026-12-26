// Vercel Serverless Function (Web Request/Response Handler)
// Multimodal Gemini Flash AI Triage + Vision Evidence Analyzer.
// Server-side GEMINI_API_KEY only — uses x-goog-api-key header, auto-discovers models on 404,
// and falls back cleanly to deterministic mode if missing or upstream fails.

const DEFAULT_MODEL = 'gemini-2.5-flash';

function normalizeModelId(modelName = '') {
  return String(modelName).trim().replace(/^models\//i, '');
}

function sanitizeSecret(text = '', apiKey = '') {
  let out = String(text || '');
  if (apiKey) {
    out = out.split(apiKey).join('[REDACTED_KEY]');
  }
  out = out.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_KEY]');
  return out.replace(/\s+/g, ' ').trim();
}

async function readUpstreamError(response, apiKey) {
  let raw = '';
  try {
    raw = await response.text();
    const parsed = JSON.parse(raw);
    const msg = parsed?.error?.message || raw;
    return sanitizeSecret(msg, apiKey).slice(0, 220);
  } catch {
    return sanitizeSecret(raw || `HTTP ${response.status}`, apiKey).slice(0, 220);
  }
}

const EXCLUDED_MODEL_PATTERN =
  /(image|imagen|embedding|embed|tts|audio|live|robotics|veo|computer-use|aqa|learnlm|deep-research|preview-tts|bisect)/i;

function scoreCandidateModel(id) {
  const lower = id.toLowerCase();
  let score = 0;

  if (/^gemini-.*flash/i.test(lower)) {
    score += lower.includes('lite') ? 600 : 1000;
  } else {
    score += 200;
  }

  if (/(deprecated|legacy)/i.test(lower)) {
    score -= 500;
  } else if (/(exp|preview)/i.test(lower)) {
    score -= 100;
  }

  const verMatch = lower.match(/^gemini-(\d+(?:\.\d+)?)/);
  if (verMatch) {
    score += parseFloat(verMatch[1]) * 20;
  }

  // Slightly prefer canonical aliases over dated/numbered snapshots when scores tie
  const segments = lower.split('-').length;
  score -= segments * 0.5;

  return score;
}

async function discoverFlashModels(apiKey, excludeModel = '') {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
    });
    if (!res.ok) return [];

    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models : [];

    const candidates = models
      .filter((m) => {
        const methods = Array.isArray(m.supportedGenerationMethods)
          ? m.supportedGenerationMethods
          : [];
        if (!methods.includes('generateContent')) return false;
        const id = normalizeModelId(m.name);
        if (!id || id === excludeModel) return false;
        if (!/^gemini-/i.test(id)) return false;
        if (EXCLUDED_MODEL_PATTERN.test(id)) return false;
        return true;
      })
      .map((m) => normalizeModelId(m.name));

    candidates.sort((a, b) => scoreCandidateModel(b) - scoreCandidateModel(a));
    return candidates;
  } catch (err) {
    console.error('Model discovery error:', sanitizeSecret(err?.message || '', apiKey));
    return [];
  }
}

async function callGenerateContent(modelId, apiKey, requestBody) {
  const cleanId = normalizeModelId(modelId);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cleanId
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(requestBody),
  });

  return { response, modelId: cleanId };
}

export async function GET() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = normalizeModelId(process.env.GEMINI_MODEL || DEFAULT_MODEL);
  return Response.json({
    ok: true,
    aiConfigured: Boolean(apiKey),
    mode: apiKey ? 'gemini' : 'deterministic',
    model: apiKey ? model : null,
  });
}

export async function POST(request) {
  const startMs = Date.now();
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const primaryModel = normalizeModelId(process.env.GEMINI_MODEL || DEFAULT_MODEL);

  if (!apiKey) {
    return Response.json(
      {
        ok: false,
        mode: 'deterministic',
        fallbackReason: 'GEMINI_API_KEY is not configured on the server',
        triageMs: Date.now() - startMs,
      },
      { status: 200 }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch (error) {
    console.error('Invalid JSON payload in /api/triage:', error?.message);
    return Response.json({ ok: false, error: 'Invalid JSON request body' }, { status: 400 });
  }

  const {
    title = '',
    description = '',
    location = '',
    institutionName = 'MMMUT Gorakhpur — Campus Innovation',
    imageBase64 = '',
    imageMimeType = 'image/jpeg',
    analyzeOnly = false,
    deterministicContext = {},
  } = payload || {};

  const cleanBase64 =
    typeof imageBase64 === 'string'
      ? imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
      : '';

  if (!title.trim() && !description.trim() && !cleanBase64) {
    return Response.json(
      { ok: false, error: 'Complaint text or photo evidence is required' },
      { status: 400 }
    );
  }

  const hasImage = cleanBase64.length > 0;

  const prompt = [
    `You are the multimodal Campus Innovation AI triage agent for "${institutionName}".`,
    hasImage
      ? `Inspect the attached campus photo carefully for physical hazards, sanitation issues, infrastructure faults, IT outages, or academic/hostel problems.`
      : `Analyze the student's campus issue report and classify it accurately.`,
    ``,
    `Context provided by student:`,
    `- Mode: ${analyzeOnly ? 'Photo Pre-Analysis (auto-fill form)' : 'Full Issue Triage'}`,
    `- Title: ${title || '(none provided — infer from photo/description)'}`,
    `- Location: ${location || '(infer if visible or use General Campus)'}`,
    `- Description: ${description || '(none provided — describe what is visible in the photo)'}`,
    deterministicContext?.ruleId
      ? `- Deterministic Rule Hint: ${deterministicContext.ruleId} (${deterministicContext.category}, ${deterministicContext.priority}, ${deterministicContext.assignedRole})`
      : '',
    ``,
    `Valid categories (choose EXACTLY one): "Safety", "Exam & Academics", "Mess", "Labs & Infra", "Wi-Fi & IT", "Hostel".`,
    `Valid priorities (choose EXACTLY one): "P1" (Critical/Life Safety/Urgent Exam), "P2" (High/Mess/Lab Equipment), "P3" (Medium/Wi-Fi/Hostel Maintenance).`,
    ``,
    `Return ONLY valid JSON matching this exact schema:`,
    `{`,
    `  "title": "Short, clear 5-10 word issue title",`,
    `  "category": "Safety | Exam & Academics | Mess | Labs & Infra | Wi-Fi & IT | Hostel",`,
    `  "priority": "P1 | P2 | P3",`,
    `  "hazardDetected": true or false,`,
    `  "visibleEvidenceSummary": "1-2 sentences describing concrete visual evidence in the photo, or 'No photo attached — text-based triage.' if no image",`,
    `  "suggestedDepartment": "Responsible campus department name",`,
    `  "slaHours": 2 or 6 or 12 or 16 or 24,`,
    `  "confidence": integer 0 to 100,`,
    `  "aiReasoning": "1-2 concise sentences explaining why this category, priority, and SLA apply",`,
    `  "formalSummary": "1-2 sentence formal operational summary suitable for an official campus memo",`,
    `  "requestedAction": "Specific 1-2 sentence directive for the campus authority",`,
    `  "sentiment": "Critical / Alarmed | Frustrated / Urgent | Concerned | Constructive / Neutral",`,
    `  "urgencySignals": ["1 to 4 short risk or urgency keywords"]`,
    `}`,
  ]
    .filter(Boolean)
    .join('\n');

  const parts = [{ text: prompt }];
  if (hasImage) {
    parts.push({
      inline_data: {
        mime_type: imageMimeType || 'image/jpeg',
        data: cleanBase64,
      },
    });
  }

  const requestBody = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
    },
  };

  let attemptedModel = primaryModel;

  try {
    let { response: geminiResponse, modelId } = await callGenerateContent(
      primaryModel,
      apiKey,
      requestBody
    );
    attemptedModel = modelId;

    if (
      geminiResponse.status === 404 ||
      geminiResponse.status === 429 ||
      geminiResponse.status === 503
    ) {
      const firstStatus = geminiResponse.status;
      const firstErr = await readUpstreamError(geminiResponse, apiKey);
      console.error(`Gemini HTTP ${firstStatus} on model "${modelId}": ${firstErr}`);

      const discoveredModels = await discoverFlashModels(apiKey, modelId);
      const retryQueue = discoveredModels.slice(0, 2);

      if (retryQueue.length === 0) {
        return Response.json(
          {
            ok: false,
            mode: 'deterministic',
            fallbackReason: `HTTP ${firstStatus} on "${modelId}" (no fallback text/vision Gemini model discovered): ${firstErr}`,
            triageMs: Date.now() - startMs,
          },
          { status: 200 }
        );
      }

      for (const candidateModel of retryQueue) {
        attemptedModel = candidateModel;
        const retry = await callGenerateContent(candidateModel, apiKey, requestBody);
        geminiResponse = retry.response;
        modelId = retry.modelId;

        if (geminiResponse.ok) break;

        if (
          geminiResponse.status !== 404 &&
          geminiResponse.status !== 429 &&
          geminiResponse.status !== 503
        ) {
          break;
        }
      }
    }

    if (!geminiResponse.ok) {
      const errMessage = await readUpstreamError(geminiResponse, apiKey);
      console.error(
        `Gemini API HTTP ${geminiResponse.status} on model "${attemptedModel}":`,
        errMessage
      );
      return Response.json(
        {
          ok: false,
          mode: 'deterministic',
          fallbackReason: `HTTP ${geminiResponse.status} on "${attemptedModel}": ${errMessage}`,
          triageMs: Date.now() - startMs,
        },
        { status: 200 }
      );
    }

    const result = await geminiResponse.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const validCategories = [
      'Safety',
      'Exam & Academics',
      'Mess',
      'Labs & Infra',
      'Wi-Fi & IT',
      'Hostel',
    ];
    const validPriorities = ['P1', 'P2', 'P3'];

    const safeCategory = validCategories.includes(parsed.category)
      ? parsed.category
      : deterministicContext?.category || 'Hostel';
    const safePriority = validPriorities.includes(parsed.priority)
      ? parsed.priority
      : deterministicContext?.priority || 'P2';
    const safeSla =
      typeof parsed.slaHours === 'number' && parsed.slaHours > 0
        ? Math.round(parsed.slaHours)
        : safePriority === 'P1'
        ? 2
        : safePriority === 'P2'
        ? 12
        : 24;

    const triageMs = Date.now() - startMs;

    return Response.json({
      ok: true,
      mode: 'gemini',
      model: attemptedModel,
      modelUsed: attemptedModel,
      triageMs,
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : title,
      category: safeCategory,
      priority: safePriority,
      hazardDetected: Boolean(parsed.hazardDetected),
      visibleEvidenceSummary:
        typeof parsed.visibleEvidenceSummary === 'string' && parsed.visibleEvidenceSummary.trim()
          ? parsed.visibleEvidenceSummary.trim()
          : hasImage
          ? 'Visual evidence analyzed by Gemini Vision.'
          : 'No photo attached — text-based triage.',
      suggestedDepartment:
        typeof parsed.suggestedDepartment === 'string' && parsed.suggestedDepartment.trim()
          ? parsed.suggestedDepartment.trim()
          : 'Campus Operations',
      slaHours: safeSla,
      confidence:
        typeof parsed.confidence === 'number'
          ? Math.max(1, Math.min(100, Math.round(parsed.confidence)))
          : 90,
      aiReasoning:
        typeof parsed.aiReasoning === 'string' && parsed.aiReasoning.trim()
          ? parsed.aiReasoning.trim()
          : 'Classified via Gemini multimodal reasoning.',
      formalSummary:
        typeof parsed.formalSummary === 'string' && parsed.formalSummary.trim()
          ? parsed.formalSummary.trim()
          : description || title,
      requestedAction:
        typeof parsed.requestedAction === 'string' ? parsed.requestedAction.trim() : '',
      sentiment: typeof parsed.sentiment === 'string' ? parsed.sentiment.trim() : 'Concerned',
      urgencySignals: Array.isArray(parsed.urgencySignals)
        ? parsed.urgencySignals.filter((s) => typeof s === 'string').slice(0, 4)
        : [],
    });
  } catch (error) {
    const safeMsg = sanitizeSecret(error?.message || 'Unexpected error', apiKey).slice(0, 180);
    console.error(`Gemini multimodal triage error on "${attemptedModel}":`, safeMsg);
    return Response.json(
      {
        ok: false,
        mode: 'deterministic',
        fallbackReason: `Error on "${attemptedModel}": ${safeMsg}`,
        triageMs: Date.now() - startMs,
      },
      { status: 200 }
    );
  }
}
