# Code map

Where things live. Update this file when folders or key files change.

## Entry
- `src/worker.ts`: Hono app. On every request it loads secrets, saves the public URL, applies config and runs D1 migrations. Routes: `/setup`, `/auth`, `/brain`, `/slack`, `/health`. Everything else serves the web app from `dist/web`. Exports the `CompanyBrainAgent` and `Sandbox` Durable Objects.
- `wrangler.jsonc`: Cloudflare config (D1 `DB`, KV `BRAIN_KV`, Durable Objects, Workers AI, rate limiters). `wrangler.reference.jsonc` is a reference copy.

## Server (`src/`)
| Folder | What it does |
|---|---|
| `src/setup/` | First run `/setup` page: checks keys, builds the Slack app manifest (`manifest.ts`), stores Slack credentials (`config-store.ts`, `secrets.ts`). |
| `src/auth/` | Sign in with Slack (OpenID) and the session middleware. |
| `src/routes/` | Dashboard API under `/brain`: settings, models, skills, automations, memories, graph, MCP connections, research, workspace prompt. |
| `src/routes/slack/index.ts` | Slack endpoints: events, interactions, OAuth install and callback, bot scopes. |
| `src/brain/slack/` | Slack logic: event handling (`events.ts`), signature check (`verify.ts`), routing, when to speak up (`chime.ts`, `triage.ts`, `proactivity.ts`), greetings, streaming replies, onboarding cards. |
| `src/brain/turn/` | The agent: `agent.ts` (Durable Object), `loop.ts` (model and tool loop), `model-profile.ts` and `brain-model.ts` (model choice), approvals, research, context. |
| `src/brain/memory/` | Memory search and write back with permission scoping. |
| `src/brain/lease/` | Tool lending: asks a teammate to approve use of their tool connection. |
| `src/brain/tools/` | Scheduling and automations, `send-to`, forget memories. `mcp/` holds MCP tools and the Google Workspace tools, `sandbox/` the code sandbox (container or Daytona), `web/` web search and page reading. |
| `src/brain/skills/` | Skills (processes, formats, voice), plus `system/` built-in skills. |
| `src/brain/codemode/` | Code Mode: model written code run in QuickJS inside the worker. |
| `src/brain/auto-research/`, `journey/`, `settings/`, `prompt/`, `admin/`, `billing/`, `observability/` | Background research, user journey, settings, prompts, admin, billing stubs, logging. |
| `src/memory/` | supermemory client, container tags (memory spaces), documents and memories. |
| `src/db/` | D1 access (`index.ts`), auto migration (`migrate.ts`, `migrations.generated.ts`), Drizzle schema in `schema/` (`auth.ts`, `slack.ts`, `brain/`). |
| `src/compat/` | Small stand ins for code from supermemory's old monorepo (auth, crypto, payments, posthog, email, vector db). |
| `src/config/` | Runtime feature flags (sandbox, email) and public URL. `brand.ts`: the product name users see (`PRODUCT_NAME`, "Slack Brain"). Edit it to rebrand a client install. |

## Web dashboard (`web/`)
- `web/main.tsx`, `web/app.tsx`: React app entry and routes.
- `web/components/`: sign in, header, configure view, icons. `web/ui/`: base UI parts. `web/lib/`, `web/hooks/`: API helpers and hooks.
- `web/build.ts`: builds into `dist/web`.

## Other
- `drizzle/`: SQL migrations. `scripts/bundle-migrations.ts`: bundles them into the worker.
- `sandbox/Dockerfile`: image for the Workers Paid container sandbox.
- `patches/`: patches for `@cloudflare/codemode` and `ai-gateway-provider`.
- `test/workers-shim.ts`: test setup. Tests sit next to code as `*.test.ts`.
- `docs/guide/`: upstream user guide (current). Other `docs/*.md`: stale upstream internal docs.
- `docs/my-setup/`: Nihal's own runbook and learnings.
- `README.md`: product overview (Slack Brain by Markeye). `docs/DEVELOPMENT.md`: settings, commands, deploy and tests. `CONTRIBUTING.md`: how to make a change. `CHANGELOG.md`: list of changes. `.github/pull_request_template.md`: PR body headings.
- `.coderabbit.yaml`: CodeRabbit house rules (review strictness, project checks, Linear context). Routine in `.kiro/steering/review.md`.
