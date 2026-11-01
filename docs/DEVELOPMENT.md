# Developer guide

Technical notes for running, changing and deploying Company Brain. The product overview is in the [README](../README.md).

## Stack
- TypeScript on Cloudflare Workers, with Hono for HTTP routes.
- Cloudflare Durable Objects: `CompanyBrainAgent`, one per org, owns turns, tools and background work.
- Cloudflare D1 (SQLite) with Drizzle ORM. Schema in `src/db/schema`, migrations in `drizzle/`.
- Cloudflare KV (`BRAIN_KV`) and Workers AI (`AI`).
- Memory on the supermemory service (`supermemory` npm package, `src/memory`).
- AI SDK for Anthropic, OpenAI, Google, xAI and any OpenAI compatible router (OpenRouter, Fireworks.ai).
- Web dashboard: React 19 and Tailwind 4, built by `bun web/build.ts` into `dist/web`.
- Package manager and runner: Bun. Tests: Vitest.

Where each folder lives: `.kiro/steering/codemap.md`.

## Settings (`.dev.vars` locally, Cloudflare secrets when deployed)
| Key | Required | What it does |
|---|---|---|
| `SUPERMEMORY_API_KEY` | Yes | Memory storage and search. Get one at https://console.supermemory.ai |
| `MODEL_API_KEY` | Yes | One Anthropic, OpenAI, Google, xAI or OpenRouter key. The prefix decides the provider |
| `PUBLIC_URL` | Yes for Slack | The public address Slack calls, for example the tunnel address |
| `OPENROUTER_MODEL` | No | Send every OpenRouter compatible call to one model, for example a free one |
| `OPENROUTER_BASE_URL` | No | Point the OpenRouter path at another OpenAI compatible router (for example Fireworks.ai) |
| `CHANNEL_OBSERVE_DELAY_SECONDS` | No | Seconds of channel quiet before new messages are saved to memory. Default 20, range 5 to 600 |
| `DAYTONA_API_KEY` | No | Code sandbox (shell, git, Python) on the Cloudflare free plan |
| `FIRECRAWL_API_KEY` | No | More web search than Firecrawl's free keyless tier (1,000 credits a month) |

The full list with comments is in `.dev.vars.example`. Never commit `.dev.vars`.

### Model providers
| Stage | Models | Memory |
|---|---|---|
| Testing and development | OpenRouter free models through `OPENROUTER_MODEL` (50 requests a day, 20 a minute) | supermemory free plan ($5 of credit each month) |
| Production and clients | Fireworks.ai: `OPENROUTER_API_KEY=<key>`, `OPENROUTER_BASE_URL=https://api.fireworks.ai/inference/v1`, `OPENROUTER_MODEL=accounts/fireworks/models/<model>` | supermemory paid plan, one account per client |

## Run it locally
The full Windows runbook, with the tunnel and the Slack app steps, is [`docs/my-setup/local-setup.md`](my-setup/local-setup.md). Short version:

```sh
bun install
cp .dev.vars.example .dev.vars   # fill in the keys
bun run dev
```

Slack has to reach your machine, so point a tunnel at the dev server (`cloudflared tunnel --url http://localhost:8787`), set `PUBLIC_URL` to the tunnel address, and create the Slack app from the tunnel's `/setup` page.

If you enable the Workers Paid block in `wrangler.jsonc`, Docker must run for the sandbox container.

## Commands
| Command | What it does |
|---|---|
| `bun install` | Install packages. Run after every fresh clone or pull |
| `bun run dev` | Start the worker locally on port 8787 |
| `bun run check-types` | Type check the worker and the web app |
| `bun run test` | Run all tests once |
| `bun run build` | Dry run deploy into `dist` |
| `bun run db:generate` | After a change in `src/db/schema`: write the migration and bundle it into the worker. The worker applies it on its next request |
| `bun run deploy` | Deploy to Cloudflare |

## Deploy to Cloudflare
1. Run `bun run deploy`, or use Cloudflare's deploy button with this repo. It asks for `SUPERMEMORY_API_KEY` and `MODEL_API_KEY`. D1, KV, Durable Objects and Workers AI are provisioned for you.
2. Open `/setup` on the new worker. It checks the keys, gives a Slack app manifest with your addresses filled in, and takes the Slack credentials back.
3. Sign in with Slack. The first person to sign in owns the deployment.
4. Install to Slack from the setup page, not from the Slack app page.

### Free plan or Workers Paid
| | Free | Workers Paid ($5 a month) |
|---|---|---|
| Long, multi step answers | Can be cut short: 50 outbound calls per request | Room for the full tool loop |
| Code sandbox | With `DAYTONA_API_KEY` | Built in container (uncomment the Workers Paid block in `wrangler.jsonc`, set `CONTAINER_SANDBOX` to `"on"`, redeploy) |

Code Mode runs in QuickJS inside the worker on both plans.

## Tests
```sh
bun run test
```
Status on 2026-11-01: 16 test files, 14 pass with 64 tests. 2 files fail to load because the repo has no Vitest config for the `@repo/*` path names and `cloudflare:` modules (tracked in MARKEYE-164).

## Working rules
- Every change has a Linear issue (team `MARKEYE`). Branch `markeye-<n>`.
- Docs only changes go straight to `main`. Code and config go through a PR reviewed by CodeRabbit. Routine: `.kiro/steering/review.md`.
- Files from upstream that we change carry a comment "Changed by Nihal Mishra, date (MARKEYE-n): why".
- See [CONTRIBUTING.md](../CONTRIBUTING.md).

## Upstream
This repo started from https://github.com/supermemoryai/company-brain. To pull upstream changes: `git fetch upstream`, merge `upstream/main` on a branch, and open a PR. Upstream's own architecture notes are in `docs/architecture.md`, `docs/agent.md`, `docs/slack.md` and `docs/spec.md`. They describe supermemory's older internal monorepo (`apps/api/...` paths), so trust the code over them. The user guide in `docs/guide/` is current.
