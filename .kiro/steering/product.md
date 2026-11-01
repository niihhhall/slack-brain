# Product

## What it is
Company Brain is an AI teammate that lives in Slack. It is supermemory's former paid product, now open source under Apache 2.0.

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
| M1 Use it | Run it locally on the free plan, connect a Slack sandbox, use it for 2 to 4 weeks, log learnings. |
| M2 Build for myself | Change and extend the repo for Nihal's own use case, based on M1 learnings. |
| Later | Sell it to clients as a setup and support service. Added to Linear as a new milestone, phase or Backlog issue when needed. |

## Client offer (future, not in scope yet)
- One separate install per client, on the client's own Cloudflare, supermemory and model accounts.
- Charge for setup, customisation (skills, tools, prompts) and support.
- Own product name and logo. No supermemory branding.
