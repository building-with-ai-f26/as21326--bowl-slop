// Hosted AI coach for Mount Neverest (Vercel serverless function).
// POST /api/coach with {character, floor, score, best} -> {line}
//
// Same job as server.js (the local version), plus the guards a public URL needs:
//  - The Anthropic key comes only from Vercel's server-side environment (ANTHROPIC_API_KEY).
//    It is never in the browser, the repo or the game code.
//  - Only POST + JSON, and only from our own page (Origin must match the host).
//  - Only numbers and a short cleaned name reach the model; never free text.
//  - max_tokens is small, so one call can't cost more than a fraction of a cent.
//  - Per-visitor limit: Vercel's firewall allows 5 calls per minute per IP (see SECURITY.md).
//    This file also keeps its own 5-per-minute limit per IP as a second layer.
//  - Daily cap: at most COACH_DAILY_CAP calls per day (default 300) per running server copy.
//  - Kill switch: delete ANTHROPIC_API_KEY in Vercel (or set COACH_ENABLED=false) and the game
//    simply shows no coach line.

const MODEL = process.env.COACH_MODEL || 'claude-haiku-5-5';
const PER_IP_PER_MIN = 5;
const DAILY_CAP = Number(process.env.COACH_DAILY_CAP) || 300;

// In-memory counters. They live as long as this server copy stays warm, so they are a
// backstop, not the main limit (the firewall rule is the main per-visitor limit).
const hits = new Map();          // ip -> [timestamps in the last minute]
let day = '';
let dayCount = 0;

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function clientIp(req) {
  return String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
    return json(res, 400, { error: 'bad request' });
  }
  // Only our own page may call this from a browser.
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  let originHost = '';
  try { originHost = new URL(req.headers.origin || '').host; } catch (e) { /* no origin */ }
  if (!originHost || originHost !== host) return json(res, 403, { error: 'forbidden' });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || process.env.COACH_ENABLED === 'false') return json(res, 503, { error: 'coach off' });

  // Per-visitor limit (second layer behind the firewall rule).
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= PER_IP_PER_MIN) {
    res.setHeader('Retry-After', '60');
    return json(res, 429, { error: 'slow down' });
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();   // keep memory bounded

  // Daily cap.
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; dayCount = 0; }
  if (dayCount >= DAILY_CAP) return json(res, 429, { error: 'daily cap reached' });
  dayCount++;

  // Vercel parses JSON bodies for us; only trust numbers and a short cleaned name.
  const input = (req.body && typeof req.body === 'object') ? req.body : {};
  const name = String(input.character || 'the climber').slice(0, 40).replace(/[^\w \-']/g, '');
  const floor = Math.min(100000, Math.max(0, Math.floor(Number(input.floor) || 0)));
  const score = Math.min(10000000, Math.max(0, Math.floor(Number(input.score) || 0)));
  const best = Math.min(10000000, Math.max(0, Math.floor(Number(input.best) || 0)));

  const prompt =
    `A student just lost a 60-second icy tower-climbing game playing ${name}. ` +
    `They reached floor ${floor}, scored ${score}; their best score is ${best}. ` +
    `Reply with exactly ONE short sentence (under 20 words): a playful taunt plus one concrete tip ` +
    `(e.g. jump right after a wall bounce for a wall kick). No emojis, no quotes, no preamble.`;

  const started = Date.now();
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 120, thinking: { type: 'disabled' }, messages: [{ role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(8000),
    });
    const j = await r.json();
    const line = j?.content?.find((b) => b.type === 'text' && b.text?.trim())?.text.trim();
    if (!r.ok || !line) throw new Error(j?.error?.type || `status ${r.status}`);
    const u = j.usage || {};
    console.log(`coach ok ${Date.now() - started}ms in=${u.input_tokens} out=${u.output_tokens} today=${dayCount}`);
    return json(res, 200, { line, ms: Date.now() - started, usage: { output_tokens: u.output_tokens } });
  } catch (e) {
    console.error('coach failed:', e.message);   // never log the key or the request headers
    return json(res, 502, { error: 'coach unavailable' });
  }
};
