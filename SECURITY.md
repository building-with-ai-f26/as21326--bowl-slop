# SECURITY.md: Mount Neverest

What the public game exposes, what could go wrong, and how each risk is handled.

## What is public
- The game and Product Page (`docs/`), served by Vercel (and the older static copy on GitHub Pages).
- `POST /api/coach` on the Vercel site: takes a hero name, floor, score and best score and returns one AI-written line.
- PostHog's public project key (`phc_...`) in the HTML. It can only send events, not read data.

## Secrets
- **Anthropic API key:** stored only in Vercel → Project → Settings → Environment Variables as `ANTHROPIC_API_KEY` (marked Sensitive). Locally it lives in a git-ignored `.env`. It is never in the repo, the game code, screenshots or chat.
- **Checked:** `git log -p` and the current tree contain no real `sk-ant-` keys (only the placeholder in `.env.example`, checked Nov 30 and again Dec 6, plus the live `game.html`); `.gitignore` blocks `.env` and `.env.*`; `.vercelignore` keeps `server.js` and `.env*` out of the Vercel upload.
- **If the key leaks:** delete it in the Anthropic console, make a new one, paste it into Vercel, redeploy.

## Abuse and cost controls on `/api/coach`
| Risk | Control |
| --- | --- |
| Someone spams the endpoint to run up the bill | Vercel firewall rule "Coach rate limit": 5 calls per minute per IP on `/api/coach`, then HTTP 429 (tested Nov 30: the 6th call in a minute got 429). The function also counts calls per IP in memory as a second layer. |
| Many IPs at once | `COACH_DAILY_CAP` (default 300) calls per day per running server copy, then 429. Hard dollar ceiling: a monthly spend limit on the Anthropic key's workspace, set by the owner in the Anthropic console. |
| One expensive call | `max_tokens` 120 and a fixed one-sentence prompt. One call is about 110 input + 40 output tokens on Claude Haiku 5.5 ($0.10 / $0.50 per million), about $0.00003. |
| Another website calls our endpoint from a visitor's browser | Only `POST` with `Content-Type: application/json`, and the `Origin` must be our own host, else 403. |
| Prompt injection | The model never sees free text from players: only numbers and a hero name cleaned to letters, digits, spaces, `-` and `'`, max 40 characters. |
| Coach down or limited | The game ignores the failure and shows no coach line. PostHog logs `coach_failed` with the status. |

## Rollback
Vercel → mount-neverest → Deployments → the previous deploy → Instant Rollback. Rehearsed Dec 6: 6 seconds to switch production back, 8 to promote the new deploy again. On the free (Hobby) plan you can only roll back to the deploy right before the current one; to go further back, redeploy that commit. After a rollback, new deploys don't take over the domain until you promote one.

## Kill switch
Set `COACH_ENABLED=false` (or delete `ANTHROPIC_API_KEY`) in Vercel and redeploy. The game keeps working without the coach.

## Known limits (honest)
- The in-memory counters reset when Vercel starts a new server copy, so the daily cap is per copy, not a global total. The firewall rule and the Anthropic spend limit are the real backstops.
- The `Origin` check stops other websites in a browser, not someone using a script. The rate limit covers that case.
- The Vercel project (`mount-neverest`) is deployed by uploading the repo's files, not linked to GitHub, so a push to GitHub does not redeploy it. Redeploy after changing the code or the environment variables. Dec 6 lesson: the key had gone missing from Vercel and the coach was silently off (503) in production; after every deploy, make one real coach call and check the Vercel runtime log.
