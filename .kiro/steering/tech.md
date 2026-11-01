# Tech

## Stack
- TypeScript on Cloudflare Workers, with Hono for HTTP routes.
- Cloudflare Durable Objects: `CompanyBrainAgent`, one per org, owns turns, tools and background work.
- Cloudflare D1 (SQLite) with Drizzle ORM. Schema in `src/db/schema`, migrations in `drizzle/`.
- Cloudflare KV (`BRAIN_KV`) and Workers AI (`AI`).
- Memory on supermemory (`supermemory` npm package, `src/memory`).
- AI SDK (`ai`, `@ai-sdk/*`) for Anthropic, OpenAI, Google, xAI and OpenRouter.
- Web dashboard: React 19, Tailwind 4, built by `bun web/build.ts` into `dist/web`.
- Package manager and runner: Bun. Tests: Vitest with the Workers pool.

## Commands (run from the repo root)
| Command | What it does |
|---|---|
| `bun install` | Install packages. Run after every fresh clone or pull. |
| `bun run dev` | Start the worker locally (wrangler dev, default port 8787). Long running: Nihal runs it in his own terminal. |
| `bun run check-types` | Type check the worker and the web app. |
| `bun run test` | Run all tests once. |
| `bun run build` | Dry run deploy into `dist`. |
| `bun run db:generate` | After a schema change: write the migration and bundle it into the worker. |
| `bun run deploy` | Deploy to Cloudflare. Only when Nihal asks. |

## Local run
- Secrets live in `.dev.vars` (gitignored). Required: `SUPERMEMORY_API_KEY`, `MODEL_API_KEY`, `PUBLIC_URL`.
- Slack must reach the PC, so run `cloudflared tunnel --url http://localhost:8787` and put the tunnel URL in `PUBLIC_URL`.
- The worker applies D1 migrations on its first request (`src/db/migrate.ts`).
- Setup page: `<PUBLIC_URL>/setup`. Health check: `<PUBLIC_URL>/health`.

## Model and memory providers (decided 2026-11-01)
| Stage | Models | Memory |
|---|---|---|
| Testing and development | OpenRouter free models (`OPENROUTER_MODEL`, now `nvidia/nemotron-3.5-super-vl:free`). 50 requests a day, 20 a minute | supermemory free plan ($5 of credit each month) |
| Production and client projects | Fireworks.ai (Nihal has a key) | supermemory paid plan, one account per client |

Fireworks is OpenAI compatible, so it should need config only, no code change: `OPENROUTER_API_KEY=<fireworks key>`, `OPENROUTER_BASE_URL=https://api.fireworks.ai/inference/v1`, `OPENROUTER_MODEL=accounts/fireworks/models/<model>`. Leave `MODEL_API_KEY` empty, because a Fireworks key has no prefix the brain recognises. Not tested yet.

## Free plan limits (Nihal uses the free plan)
- 50 outbound calls per request, so long multi-step answers can get cut short.
- No built-in container sandbox. Sandbox tools need `DAYTONA_API_KEY`.
- Do not propose Workers Paid ($5/month) as the main fix. Mention it only as an aside.

## Repo remotes
- `origin`: https://github.com/niihhhall/slack-brain (private, Nihal's copy, renamed from `company-brain` on 2026-11-01; old links redirect). The local folder is still `c:\Users\nihal\Desktop\Build\companybrain`.
- Hosting: Cloudflare only for this repo (Nihal, 2026-11-01). Not Render. Internal Cloudflare names (`company-brain` worker, D1 `company-brain`) are kept for now so local data and the Slack install survive. Rename them once, at the M3 deploy.
- `upstream`: https://github.com/supermemoryai/company-brain (read only, for updates).
- Get upstream updates: `git fetch upstream` then merge `upstream/main` on a branch and open a PR.

## Stale upstream docs
`docs/README.md`, `docs/local-dev.md`, `docs/architecture.md`, `docs/agent.md`, `docs/slack.md` and `docs/spec.md` describe supermemory's old internal monorepo (`apps/api/...` paths). Trust the code and the root `README.md` over them. Use `docs/my-setup/local-setup.md` for local setup.
