# Product

## What it is
Slack Brain by Markeye is an AI teammate that lives in Slack. Repo: https://github.com/niihhhall/slack-brain (private, renamed from `company-brain` on 2026-11-01). It is built on Company Brain, supermemory's former paid product, open sourced under Apache 2.0.

Branding (Nihal, 2026-11-01): in Slack and everything users see, only "Slack Brain" by Markeye. No supermemory name or logo. Keep `LICENSE` and one credit line to supermemory in the README Credits. The supermemory service stays as hidden memory storage.

It does these things:
- Remembers decisions, projects, owners and context from the Slack channels it is in.
- Answers from the team's own conversations and connected tools, not from the internet.
- Acts in tools over MCP (GitHub, Linear, Notion, Google Workspace and more), always under the asker's own connection.
- Speaks up in a conversation without a mention when it knows the answer. Org and channel settings control how often.
- Runs code in a sandbox and returns charts, CSVs and PDFs in Slack.
- Sends scheduled digests and runs research on its own.
- Learns processes and voice from skills and a workspace prompt.

Privacy: memory is a permissions graph. The brain only reads with the asker's own access.
- Public channel: shared org memory.
- Private channel: that channel's memory plus shared memory.
- DM: personal memory, every private channel the asker is in, and shared memory.

Platform: Slack only. Login is Slack only. The web dashboard at `/` shows the memory graph and settings, but has no chat.

## Owner and plan
Owner: Nihal (non-technical operator). Kiro does the technical work.

| Milestone | Goal |
|---|---|
| M1 Use it | Run it locally on the free plan, connect Slack, use it for 1 to 4 weeks, log learnings. |
| M2 Build for myself | Change and extend the repo for Nihal's own use case, based on M1 learnings. |
| M3 Deploy on Cloudflare | Go live on Cloudflare (fixed address, Fireworks.ai models, own Slack branding). Then Slack Brain is done. |
| Later | Sell it to clients as a setup and support service. |

## Two products, two repos (Nihal, 2026-11-01)
- **Slack Brain** (this repo): Slack only, on Cloudflare. Not Render, not Discord. Tool connections (Linear, GitHub, Google) are done here.
- **Discord Brain** (future, separate private repo): created after Slack Brain is deployed, by copying this repo at a release tag. It holds the parked milestones "Render hosting" and "Discord". Slack parts get removed there. Its own Linear project, keys and accounts.
- Never combine Slack and Discord in one repo.

## Client offer (future, not in scope yet)
- One separate install per client, on the client's own Cloudflare, supermemory and model accounts.
- Charge for setup, customisation (skills, tools, prompts) and support.
- Own product name and logo. No supermemory branding.
