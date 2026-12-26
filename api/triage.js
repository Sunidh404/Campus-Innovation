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

async function discoverFlashModel(apiKey, excludeModel = '') {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
    });
    if (!res.ok) return null;

    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models : [];
    const excludedPattern = /(embedding|tts|image-generation|imagen|veo|live|audio|robotics|aqa|bisect)/i;

    const candidates = models
      .filter((m) => {
        const methods = Array.isArray(m.supportedGenerationMethods)
          ? m.supportedGenerationMethods
          : [];
        if (!methods.includes('generateContent')) return false;
        const id = normalizeModelId(m.name);
        if (!id || id === excludeModel) return false;
        if (!id.toLowerCase().includes('gemini')) return false;
        if (excludedPattern.test(id)) return false;
        return true;
      })
      .map((m) => normalizeModelId(m.name));

    if (candidates.length === 0) return null;

    // Rank multimodal Flash models highest, preferring stable 2.5 / 2.0 / 1.5 releases
    candidates.sort((a, b) => {
      const score = (id) => {
        const lower = id.toLowerCase();
        let s = 0;
        if (lower.includes('flash')) s += 100;
        if (lower.includes('2.5')) s += 40;
        else if (lower.includes('2.0')) s += 30;
        else if (lower.includes('1.5')) s += 20;
        if (lower.includes('lite')) s -= 5;
        if (lower.includes('exp') || lower.includes('preview')) s -= 10;
        return s;
      };
      return score(b) - score(a);
    });

    return candidates[0];
  } catch (err) {
    console.error('Model discovery error:', sanitizeSecret(err?.message || '', apiKey));
    return null;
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

    if (geminiResponse.status === 404) {
      const firstErr = await readUpstreamError(geminiResponse, apiKey);
      console.error(`Gemini 404 on model "${modelId}": ${firstErr}`);

      const discoveredModel = await discoverFlashModel(apiKey, modelId);
      if (discoveredModel) {
        attemptedModel = discoveredModel;
        const retry = await callGenerateContent(discoveredModel, apiKey, requestBody);
        geminiResponse = retry.response;
        modelId = retry.modelId;
      } else {
        return Response.json(
          {
            ok: false,
            mode: 'deterministic',
            fallbackReason: `HTTP 404 on "${modelId}" (no fallback generateContent model discovered): ${firstErr}`,
            triageMs: Date.now() - startMs,
          },
          { status: 200 }
        );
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
