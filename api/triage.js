// Vercel Serverless Function (Web Request/Response Handler)
// Multimodal Gemini Flash AI Triage + Vision Evidence Analyzer.
// Server-side GEMINI_API_KEY only — falls back cleanly to deterministic mode if missing or upstream fails.

const DEFAULT_MODEL = 'gemini-2.5-flash';

export async function GET() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  return Response.json({
    ok: true,
    aiConfigured: Boolean(apiKey),
    mode: apiKey ? 'gemini' : 'deterministic',
    model: apiKey ? model : null,
  });
}

export async function POST(request) {
  const startMs = Date.now();
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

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
    console.error('Invalid JSON payload in /api/triage:', error);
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

  const cleanBase64 = typeof imageBase64 === 'string'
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

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const geminiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('Gemini API non-OK response:', geminiResponse.status, errText);
      return Response.json(
        {
          ok: false,
          mode: 'deterministic',
          fallbackReason: `Gemini API returned HTTP ${geminiResponse.status}`,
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
    const validCategories = ['Safety', 'Exam & Academics', 'Mess', 'Labs & Infra', 'Wi-Fi & IT', 'Hostel'];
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
      model,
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
      sentiment:
        typeof parsed.sentiment === 'string' ? parsed.sentiment.trim() : 'Concerned',
      urgencySignals: Array.isArray(parsed.urgencySignals)
        ? parsed.urgencySignals.filter((s) => typeof s === 'string').slice(0, 4)
        : [],
    });
  } catch (error) {
    console.error('Gemini multimodal triage error:', error);
    return Response.json(
      {
        ok: false,
        mode: 'deterministic',
        fallbackReason: 'Gemini multimodal call failed or timed out; deterministic rules applied',
        triageMs: Date.now() - startMs,
      },
      { status: 200 }
    );
  }
}
