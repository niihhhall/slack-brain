# Build queue

Source of truth for what is being built. Read this first after any chat loss, then check Linear.

Last updated: 2026-11-01

## Now
M1 Use it. Local setup on Nihal's Windows PC, free plan.

## M1 Use it
| Issue | Task | Status |
|---|---|---|
| MARKEYE-156 | Repo setup: private copy, steering files, setup docs | Done |
| MARKEYE-157 | Install dependencies and pass type check and tests | Next |
| MARKEYE-158 | Get keys: supermemory and one AI model key | Waiting on Nihal |
| MARKEYE-159 | Run locally with a Cloudflare tunnel | Todo |
| MARKEYE-160 | Create Slack sandbox and Slack app, install the bot | Todo |
| MARKEYE-161 | First real test: answers, memory and privacy | Todo |
| MARKEYE-162 | Connect tools (Linear, GitHub, Google) and test actions | Todo |
| MARKEYE-163 | Use it daily for 2 to 4 weeks and log learnings | Todo |

## M2 Build for myself
No issues yet. Draft them from `docs/my-setup/learnings.md` when M1 ends.

## Future (not planned yet)
- Client offer: fresh install runbook, own brand name, pricing, contract and data processing agreement.
- Other chat platforms (Discord first) would need a new message adapter, login and privacy mapping.
- Workers Paid ($5/month) for longer answers and the built-in sandbox, only if Nihal decides to pay.

## Tests
| Test | Status |
|---|---|
| `bun install` | Not run |
| `bun run check-types` | Not run |
| `bun run test` (12 test files) | Not run |
| `/health` and `/setup` load over the tunnel | Not run |
| Bot replies to DM and mention | Not run |
| Memory recall of an older decision | Not run |
| Private channel content stays private | Not run |
| Tool actions from Slack | Not run |

## Environment facts (2026-11-01)
- Installed: Bun 1.4.3, Node 24.12.0, Git 2.51, GitHub CLI 2.82, cloudflared 2026.10.3.
- Not installed: Docker (not needed on the free plan).
- Upstream base commit: `ef8a45e` (supermemoryai/company-brain main).

## Waiting on Nihal
- `SUPERMEMORY_API_KEY` and `MODEL_API_KEY` (MARKEYE-158).
- A free Slack developer program account for the sandbox workspace (MARKEYE-160).
