# Build queue

Source of truth for what is being built. Read this first after any chat loss, then check Linear.

Last updated: 2026-11-01

## Now
Product: **Slack Brain by Markeye** (repo `niihhhall/slack-brain`, renamed from `company-brain` on 2026-11-01). Slack only, on Cloudflare. M1 Use it: local setup on Nihal's Windows PC, free plan.

Paused 2026-11-01 night: app and tunnel stopped on purpose. To resume: start `cloudflared tunnel --url http://localhost:8787`, put the new address in `PUBLIC_URL` in `.dev.vars`, start `bun run dev`, check `/health`, then give Nihal the manifest for the new address (`slackAppManifest(<address>)` in `src/setup/manifest.ts`).

Next in order: (1) Nihal applies the Slack Brain manifest and icon (`web/public/slack-brain-icon.png`) in the Slack app settings (MARKEYE-172 is merged), (2) MARKEYE-162 connect tools, (3) MARKEYE-161 last test checks, (4) MARKEYE-163 one week of daily use, then M2.

## M1 Use it
| Issue | Task | Status |
|---|---|---|
| MARKEYE-156 | Repo setup: private copy, steering files, setup docs | Done |
| MARKEYE-157 | Install dependencies and pass type check and tests | Done (2 test files fail to load, see MARKEYE-164) |
| MARKEYE-158 | Get keys: supermemory and one AI model key | Done (supermemory free, OpenRouter free tier: 50 free model requests a day) |
| MARKEYE-165 | Let the brain use a free OpenRouter model (`google/gemma-4-26b-a4b-it:free`) | Done: PR #1 merged (680bd49). CodeRabbit: 1 nitpick fixed, then clean. Live reply from the free model to be checked in MARKEYE-161. `OPENROUTER_MODEL` set in `.dev.vars`. Free model returned 429 (shared upstream limit) on 2 test calls |
| MARKEYE-159 | Run locally with a Cloudflare tunnel | Done (quick tunnel, `PUBLIC_URL` set, manifest has full URLs) |
| MARKEYE-160 | Create Slack sandbox and Slack app, install the bot | Done: installed in the Markeye workspace (Nihal's own, not a sandbox). Home channel created, greeting DM sent, dashboard loads |
| MARKEYE-161 | First real test: answers, memory and privacy | In progress. DM 1 failed: Gemma 26B free rate limited (429). Switched to `nvidia/nemotron-3.5-super-vl:free`. DM 2 ("heey") PASS: reply in 10s, OpenRouter spend 0 USD. Tunnel now `earlier-around-supervisor-warrant` (restarted 2026-11-01 after the old tunnel stopped; `PUBLIC_URL` updated), Slack manifest updated. Next: memory and privacy checks |
| MARKEYE-169 | Recall new channel facts within 30 seconds (Fix A: `CHANNEL_OBSERVE_DELAY_SECONDS` default 20. Fix B: search unsaved recent messages with the same privacy scope) | In Review: PR #4 (`markeye-169`). Live tests PASS: (1) save after 28s (was 3 min); a fact asked 79s after posting was answered from recent messages while memory search was empty; (2) private channel without the bot stays invisible. Repeat of test 1 on the live check version also PASS. CodeRabbit rounds 1 to 5: 18 findings, all fixed (last commit 63175e9). Done: PR #4 merged (a2c272e) on Nihal's call after round 6 (no actionable comments, 1 docstring warning), without a house rules approval. App runs `main` with the feature |
| MARKEYE-168 | Memory latency: `dreaming: "instant"` is never sent to supermemory (default `dynamic` batches for minutes) | Done: PR #3 merged. Live SDK check: searchable in 25s (was more than 16 min). Slack check is memory test try 3 |
| MARKEYE-167 | Shared memory settings rejected (entityContext over 1500 chars) | Done: PR #2 merged (0639c16). Log check for no supermemory 400 on the next Slack message |
| MARKEYE-170 | CodeRabbit house rules (`.coderabbit.yaml`), Linear link and review routine (`review.md`) | PR #5 merged (08bf48b). Linear connected in CodeRabbit (Nihal, 2026-11-01). Copilot removed as reviewer (Nihal, 2026-11-01). `review.md` now has a 4 round limit, safe merge steps and one session per repo. Done: `@coderabbitai configuration` on PR #4 shows `.coderabbit.yaml` in use (assertive, en-GB). Follow up: CodeRabbit strips `<...>` placeholders in path instructions, reword later |
| MARKEYE-171 | Rewrite README, About text and topics; add CONTRIBUTING, CHANGELOG, PR template | Done (16fbe00). Standing rule: update README, CHANGELOG, description and topics after every milestone, merge or serious task |
| MARKEYE-162 | Connect tools (Linear, GitHub, Google) and test actions | Todo |
| MARKEYE-163 | Use it daily for 2 to 4 weeks and log learnings | Todo |

## Backlog
| Issue | Task | Status |
|---|---|---|
| MARKEYE-164 | Fix 2 test files that fail to load (missing Vitest config) | Backlog, low priority, discovered |
| MARKEYE-166 | Empty `PUBLIC_URL` gives a broken Slack manifest | Backlog, low priority, discovered. Workaround: set `PUBLIC_URL` first |

## M2 Build for myself
No issues yet. Draft them from `docs/my-setup/learnings.md` when M1 ends.

## M3 Deploy on Cloudflare (milestone created 2026-11-01)
| Issue | Task | Status |
|---|---|---|
| MARKEYE-172 | Slack branding: bot name "Slack Brain", no supermemory name or logo in Slack, placeholder icon | Done: PR #6 merged (013d3a4) after 3 CodeRabbit rounds (round 1: 4 findings, 3 fixed plus the supermemory logo on approval cards, 1 declined; round 2: approved; round 3: icon moved to a new file, README change note). Name lives in `src/config/brand.ts`, icon in `web/public/slack-brain-icon.png`. `/setup` shows "Slack Brain setup" live. Waiting on Nihal: paste the new manifest and upload the icon in the Slack app settings. Kept on purpose: internal AI prompt text, `#company-brain` channel name, web dashboard labels, setup page naming the supermemory key. Left over: "Verify account" button in `account-link.ts` falls back to app.supermemory.ai (no issue yet) |
Other M3 work, no issues yet: `bun run deploy` to Cloudflare, fixed address, Slack app on the live address, Fireworks.ai for production models, rename internal Cloudflare names (`company-brain` worker and D1) at deploy time, tag a release (for example `v1.0`).

## Parked for Discord Brain (Nihal, 2026-11-01)
Not for this repo. Slack Brain stays Slack only, on Cloudflare. Two Linear milestones are parked here until a Discord Brain project exists: "Parked: Render hosting (for Discord Brain)" (Node on Render, Postgres, Key Value, Inngest) and "Parked: Discord (for Discord Brain)" (discord.js gateway bot as a Render worker).

How Discord Brain gets created, after Slack Brain is deployed:
1. Tag the finished Slack Brain, for example `v1.0`.
2. `gh repo create niihhhall/discord-brain --private`.
3. Copy Slack Brain into it with full history (keeps the Apache 2.0 credit and our change notes). The repos are independent after that.
4. Remove the Slack parts there, write its own README and steering files.
5. New Linear project "Discord Brain". Move both parked milestones into it.
6. Its own keys and accounts (supermemory key, Discord bot). No shared data with Slack Brain.
Bug fixes made later in Slack Brain must be copied into Discord Brain by hand.

## Future (not planned yet)
- Client offer: fresh install runbook, own brand name, pricing, contract and data processing agreement.
- Self-hosted supermemory (not open source, free lite license up to 10,000 documents, same API) for privacy-sensitive clients.
- Production models on Fireworks.ai (see `tech.md`). Test one real Slack answer and one tool call on Fireworks before the first client.

## Tests
| Test | Status |
|---|---|
| `bun install` | Pass (559 packages, about 6 minutes) |
| `bun run check-types` | Pass |
| `bun run build` (dry run) | Pass |
| `bun run test` (12 test files) | 10 files pass (34 tests). 2 files fail to load: `catalog.test.ts` and `quickjs-executor.test.ts` (MARKEYE-164) |
| `/health`, `/setup` and `/` load on localhost | Pass (D1 migration applied on first request) |
| `/health` and `/setup` load over the tunnel | Pass |
| Bot replies to DM and mention | DM pass (2026-11-01). Mention not run. Note: the cost log line says `grok-4.5` with an estimate, but the real call goes to `OPENROUTER_MODEL` and OpenRouter shows 0 USD |
| Memory recall of an older decision | PASS (2026-11-01, after MARKEYE-168): both decisions recalled with owner (Linear, invoices on the 1st). Delay from post to recall is 3 to 4 minutes: 180s observe wait + model + about 25s supermemory instant processing. Nihal wants 30 seconds or less |
| Private channel content stays private | Not run |
| Tool actions from Slack | Not run |

## Free OpenRouter models with tool support (2026-11-01)
`nvidia/nemotron-3.5-super-vl:free` (in use since 2026-11-01, 1000k context), `google/gemma-4-26b-a4b-it:free` (first choice, often rate limited), `nvidia/nemotron-3.5-embed-8b:free` is an embedding model and cannot chat, `google/gemma-4-31b-it:free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, `nvidia/nemotron-3.5-super-vl:free`, `thinkingmachines/inkling:free`, `cohere/north-mini-code:free` and others. Free models share an upstream rate limit pool, so 429 errors happen at busy times.

## Environment facts (2026-11-01)
- Installed: Bun 1.4.3, Node 24.12.0, Git 2.51, GitHub CLI 2.82, cloudflared 2026.10.3.
- Not installed: Docker (not needed on the free plan).
- Upstream base commit: `ef8a45e` (supermemoryai/company-brain main).

## Decisions
- 2026-11-01: The shared container `sm_org_shared` holds 20 LinkedIn outreach, lead and Airtable approval memories. Correction after checking supermemory: they are NOT from another project. They come from the bot's own 7 day backfill of the public Slack channels `#yc-outreach` and `#alerts-linkedin` (4 history documents, 08:37 to 08:39 UTC). Nihal decided to keep them. Revisit before any client install.
- 2026-11-01: supermemory processing is slow. The decision document was `status=done` but `dreamingStatus=dreaming` (no searchable memory yet) for more than 16 minutes after it was saved.
- 2026-11-01: Channel memories save about 3 minutes after the last channel message (`OBSERVE_DELAY_SECONDS` in `src/brain/slack/channel-observe.ts`), then supermemory needs 1 to 2 minutes to process. Wait at least 5 minutes before a memory recall test.

## Waiting on Nihal
- Pick a backup free model if Gemma stays rate limited, or add a free Google AI Studio key in OpenRouter integrations.
- A free Slack developer program account for the sandbox workspace (MARKEYE-160).
