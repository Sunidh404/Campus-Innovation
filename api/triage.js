// Vercel Serverless Function (Web Request/Response Handler)
// Enhances Step 1 Intake Parsing and Step 5 Formal Document wording via Gemini 3.5 Flash-Lite.
// Falls back cleanly if GEMINI_API_KEY is not configured or upstream errors occur.

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { ok: false, mode: 'deterministic', reason: 'GEMINI_API_KEY not configured' },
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
    institutionName = 'Campus Innovation University',
    deterministicContext = {},
  } = payload || {};

  if (!title.trim() && !description.trim()) {
    return Response.json({ ok: false, error: 'Issue title or description required' }, { status: 400 });
  }

  const prompt = [
    `You are Campus Innovation, an agentic campus operations triage assistant for "${institutionName}".`,
    `Deterministic rule engine matched:`,
    `- Category: ${deterministicContext.category || 'General'}`,
    `- Priority: ${deterministicContext.priority || 'P3'}`,
    `- Rule ID: ${deterministicContext.ruleId || 'RULE-007'}`,
    `- Assigned Authority: ${deterministicContext.assignedRole || 'Campus Operations'}`,
    `- SLA Hours: ${deterministicContext.slaHours || 24}`,
    ``,
    `Student Report:`,
    `Title: ${title}`,
    `Location: ${location}`,
    `Description: ${description}`,
    ``,
    `Return ONLY valid JSON with these exact keys:`,
    `{`,
    `  "summary": "Concise 1-2 sentence operational summary for campus facilities/authorities",`,
    `  "sentiment": "One of: Critical / Alarmed, Frustrated / Urgent, Concerned, Constructive / Neutral",`,
    `  "urgencySignals": ["array of 1 to 4 short extracted urgency/risk phrases"],`,
    `  "requestedAction": "Specific, actionable 1-2 sentence administrative directive for the assigned authority",`,
    `  "formalLetterParagraph": "Polite, crisp 2-3 sentence formal memorandum opening paragraph describing the issue, location, impact, and urgency"`,
    `}`,
  ].join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  try {
    const geminiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('Gemini API returned non-OK status:', geminiResponse.status, errText);
      return Response.json(
        { ok: false, mode: 'deterministic', reason: `Upstream HTTP ${geminiResponse.status}` },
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

    return Response.json({
      ok: true,
      mode: 'hybrid',
      model: 'gemini-3.5-flash-lite',
      enhancement: {
        summary: typeof parsed.summary === 'string' ? parsed.summary : '',
        sentiment: typeof parsed.sentiment === 'string' ? parsed.sentiment : '',
        urgencySignals: Array.isArray(parsed.urgencySignals) ? parsed.urgencySignals : [],
        requestedAction: typeof parsed.requestedAction === 'string' ? parsed.requestedAction : '',
        formalLetterParagraph:
          typeof parsed.formalLetterParagraph === 'string' ? parsed.formalLetterParagraph : '',
      },
    });
  } catch (error) {
    console.error('Gemini triage error:', error);
    return Response.json(
      { ok: false, mode: 'deterministic', reason: 'Gemini call failed, using deterministic fallback' },
      { status: 200 }
    );
  }
}
