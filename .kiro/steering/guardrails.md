# Guardrails

## Change policy
- Show Nihal the plan first and wait for his yes before changing anything.
- Docs only changes (`.md`, `docs/`, `.kiro/steering/`) go straight to `main`.
- Code or config changes (`.ts`, `.tsx`, `package.json`, `wrangler.jsonc`, CI) go on a branch and through a PR. Reviewer: CodeRabbit only (no GitHub Copilot). Follow `review.md`, including the 4 round limit and the safe merge steps.
- Commit and push after every finished piece of work. `git status` must be clean apart from gitignored files.
- After every milestone, merge, or serious or necessary task, update the README, `CHANGELOG.md`, the GitHub description and the topics too (Nihal's rule, 2026-11-01). Do not wait to be asked.
- Do not change upstream files unless the task needs it. Keep Nihal's own work in `docs/my-setup/` and `.kiro/` where possible, so upstream merges stay easy.

## Secrets
- Secrets live only in `.dev.vars` locally, or as Cloudflare secrets (`wrangler secret put`) when deployed.
- Never print a secret value in chat, logs, commits, Linear or docs. Refer to it by key name only.
- When Nihal gives a key, write it into `.dev.vars` with file tools, then confirm by key name and length only.

## Money
- Free plans only (Cloudflare free, Slack sandbox, free cloudflared tunnel, Firecrawl free tier).
- Before any step that can cost money (model usage, supermemory beyond free tier, Daytona), tell Nihal the expected cost first.

## Testing
- Test in a Slack sandbox workspace, never in a client's real Slack.
- Use a small number of test messages. Plan the test count before running.
- Delete temp and scratch files after use.

## License and brand (Apache 2.0)
- Keep `LICENSE` and all existing copyright and license notices.
- Add a short "changed by" note to any upstream file we modify.
- Do not use the supermemory name or logo as our brand, and do not suggest supermemory supports our product.
- Before selling, run a license check on npm packages and have a lawyer check client contracts.

## Visibility
- The GitHub repo stays private. Only Nihal's exact sentence "You are good to go public with this." allows a visibility change, after a secrets and personal data scan.
