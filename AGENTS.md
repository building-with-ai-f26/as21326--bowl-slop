# AGENTS.md — Coding Agent Operating Manual

> Give this file to your coding agent and check that it is using these instructions. Keep the stack, commands, and ground rules current.

## 1. Project Overview
- **What this repo builds:** Mount Neverest, a browser tower-climbing game with icy, momentum-based jumps and eight heroes (four parody heroes plus Batman, Superman, SpongeBob and Aang), plus its Product Page.
- **Primary user & core workflow:** NYU students with 5–10 spare minutes: open link → pick a hero → climb (dodge villain beams, grab power-ups, ride moving and slanted platforms) → fall → read a one-line AI coach tip → retry. Full PRD in `docs/index.html`.
- **Tech stack:** Game = plain JavaScript + Canvas, no build step: `docs/game.html` (physics, levels, enemies, power-ups, menus, keyboard + touch/tilt controls), `docs/characters.js` (hero perks, the four licensed heroes and all villains), `docs/art-vector.js` / `art-pixel.js` / `art-codex.js` (the "picks" art for the licensed heroes and their villains, from the Skydance demo), `docs/audio.js` (Web Audio music and sound effects, no files). Coach = a small dependency-free Node server (`server.js`) that serves `docs/` and exposes `POST /api/coach`, which calls Claude Haiku through the Anthropic API. Analytics = PostHog (public `phc_` project key in the HTML; it can only send events). Hosted on Vercel: `docs/` is the site and `api/coach.js` is the serverless coach (key in Vercel's environment variables). The older GitHub Pages copy from `/docs` is static, so the coach is off there.
- **Structure:** `docs/index.html` Product Page + living PRD + build log · `docs/game.html`, `characters.js`, `audio.js` the game · `server.js` local server + AI call · `api/coach.js` the same AI call as a Vercel function, with rate limit and daily cap · `vercel.json` / `.vercelignore` Vercel config · `SECURITY.md` risks and controls · `journal/` optional notes · `.env` (git-ignored) holds the Anthropic API key.
- **Rule for content:** Batman, Superman, SpongeBob and Aang were brought over from the private Skydance demo on Dec 6 (Adam's decision). No other licensed characters, and no studio promo material (posters, ad end cards), in this public repo.

## 2. Commands
- **Install dependencies:** none (needs Node 20.12+)
- **Set up secrets:** `cp .env.example .env`, then put your Anthropic API key in `.env`
- **Run locally:** `node server.js`, then open http://localhost:8123 (the game still runs without a key; the coach line just won't appear). Testing shortcut: add `?floor=60` to start at floor 60 (villains from 50, slanted ramps from 100). Power-ups: jump boost, grip boots, slow tower (hourglass: tower at 40% speed for 8s)
- **Run deterministic tests:** none yet; Build 1 was checked by hand and with in-browser bot play-tests
- **Run model evals:** none yet (Build 4). Manual check: finish a run and confirm a coach line appears and `coach_received` shows in PostHog

## 3. Non-Negotiable Engineering Rules
1. **Plan before coding:** Before touching multiple files, propose a brief plan and wait for approval.
2. **Small batches:** Make small, focused changes that can be reviewed and explained by a human in a single Pull Request.
3. **Explainability:** Avoid unnecessary abstractions or dependencies. Help the human builder understand the main components, what changed, why it matters, what could break, and how it was checked.
4. **Verify changes:** Run relevant checks. For a reproducible logic bug, use a failing test to demonstrate the fix when practical. Record manual checks and known limitations; follow the selected Build 4 evaluation track.
5. **Zero secrets in code:** Never hardcode API keys, tokens, or credentials. Always read from environment variables (`.env`) and update `.env.example` when new variables are needed.
6. **Stop when looping:** If a fix fails twice in a row, stop, summarize what failed, and ask the human before trying a third approach.

## 4. Shipping (Vercel)
- **Deploy:** the Vercel project `mount-neverest` is NOT linked to GitHub. Push to `main` (updates GitHub Pages), then run `vercel deploy --prod` from a folder linked to `mount-neverest` holding `docs/`, `api/`, `vercel.json` and `.vercelignore`. No build step: `docs/` is served as-is and `api/coach.js` becomes the function.
- **Rollback:** Vercel → Deployments → previous deploy → Instant Rollback (free plan: only the deploy right before the current one).
- **Secrets:** `ANTHROPIC_API_KEY` lives only in Vercel → Settings → Environment Variables. Never in code, the repo, chat or screenshots. Optional: `COACH_MODEL`, `COACH_DAILY_CAP`, `COACH_ENABLED=false` (kill switch).
- **After a deploy:** play one run on the live link and check that a coach line appears and `coach_received` shows in PostHog.

## 5. Ask me first
- Anything that spends money, changes the rate limit or cap, or touches Vercel or Anthropic settings.
- Adding a dependency or a new API call.

## 6. Rules from real mistakes
- **Haiku thinking ate the whole reply (Build 2):** keep `thinking: {type: "disabled"}` and a small `max_tokens` for one-line answers.
- **A public URL needs limits before it needs features (Build 3/4):** never ship an endpoint that calls a paid API without a per-visitor limit, a cap and a kill switch.
