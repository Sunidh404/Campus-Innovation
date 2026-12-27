// Pre-submit Anti-Fake & Anti-Spam Shield for Campus Innovation

const PURE_SPAM_PHRASES = new Set([
  'test',
  'testing',
  'asdf',
  'asdf123',
  'asdfgh',
  'qwerty',
  '123456',
  '12345678',
  'abc',
  'abcd',
  'abcdef',
  'lorem',
  'lorem ipsum',
  'fake',
  'free hoodie',
  'give me xp',
  'spam',
  'hello',
  'hi',
  'none',
  'na',
  'nil',
]);

const REPEATED_CHAR_RE = /(.)\1{4,}/i;

export function validateSubmissionAntiSpam(
  { title = '', description = '', hasPhoto = false },
  recentSubmissionTimes = []
) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const recentWithinMinute = (recentSubmissionTimes || []).filter(
    (ts) => typeof ts === 'number' && now - ts < windowMs
  );

  if (recentWithinMinute.length >= 3) {
    const oldest = Math.min(...recentWithinMinute);
    const waitSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return {
      ok: false,
      reason: 'rate_limit',
      cooldownSeconds: waitSec,
      message: `Anti-Spam Cooldown: Too many submissions in 60s. Wait ${waitSec}s before next report.`,
    };
  }

  const rawTitle = String(title || '').trim();
  const rawDesc = String(description || '').trim();
  const combined = `${rawTitle} ${rawDesc}`.trim();
  const normCombined = combined.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const normTitle = rawTitle.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const normDesc = rawDesc.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  if (REPEATED_CHAR_RE.test(rawTitle) || REPEATED_CHAR_RE.test(rawDesc)) {
    return {
      ok: false,
      reason: 'repeated_chars',
      cooldownSeconds: 0,
      message: 'Blocked by Anti-Spam Shield: Repeated character gibberish detected (e.g. "aaaaaa"). Please describe the actual campus issue.',
    };
  }

  if (
    PURE_SPAM_PHRASES.has(normCombined) ||
    PURE_SPAM_PHRASES.has(normTitle) ||
    (normDesc && PURE_SPAM_PHRASES.has(normDesc) && !hasPhoto)
  ) {
    return {
      ok: false,
      reason: 'test_spam',
      cooldownSeconds: 0,
      message: 'Blocked by Anti-Spam Shield: Generic test/spam input detected. Enter a real campus issue or use a Demo Scenario.',
    };
  }

  // Catch keyboard-mash tokens like "asdf123" or "qwertypoiuy" when standing alone
  const tokens = normCombined.split(' ').filter(Boolean);
  if (
    tokens.length <= 2 &&
    tokens.some((t) => /^(?:asdf|qwer|zxcv|hjkl|1234)[a-z0-9]*$/i.test(t))
  ) {
    return {
      ok: false,
      reason: 'keyboard_mash',
      cooldownSeconds: 0,
      message: 'Blocked by Anti-Spam Shield: Keyboard-mash / dummy text detected.',
    };
  }

  if (!hasPhoto) {
    if ((rawTitle && rawTitle.length < 6) || (rawDesc && rawDesc.length < 6) || combined.length < 6) {
      return {
        ok: false,
        reason: 'too_short',
        cooldownSeconds: 0,
        message: 'Blocked by Anti-Spam Shield: Title and description must be at least 6 characters.',
      };
    }

    // Low vowel / diversity gibberish check (careful to allow valid English & Hinglish like "saamp ghus gaya")
    const lettersOnly = normCombined.replace(/[^a-z]/g, '');
    if (lettersOnly.length >= 8) {
      const vowels = (lettersOnly.match(/[aeiou]/g) || []).length;
      const vowelRatio = vowels / lettersOnly.length;
      const uniqueChars = new Set(lettersOnly.split('')).size;
      if (vowelRatio < 0.14 || uniqueChars <= 3) {
        return {
          ok: false,
          reason: 'gibberish',
          cooldownSeconds: 0,
          message: 'Blocked by Anti-Spam Shield: Low-diversity / unreadable gibberish text detected.',
        };
      }
    }
  }

  return { ok: true, reason: '', cooldownSeconds: 0, message: '' };
}
