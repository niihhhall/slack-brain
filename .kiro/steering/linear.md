# Linear

- Team: Markeye (`MARKEYE`). Project: Slack Brain (`P-MARKEYE-8`, renamed from Company Brain on 2026-11-01), https://linear.app/markeye/project/slack-brain-d5c574d05f32
- Statuses: Backlog, Todo, In Progress, In Review, Done, Canceled.
- Labels in use: `phase-1`, `phase-2`, `infra`, `docs`, `test`, `agent`, `provider`, `discovered`, `Blocked`.

## Milestones
| Milestone | Meaning |
|---|---|
| M1 Use it | Local setup and real use for 2 to 4 weeks. |
| M2 Build for myself | Changes for Nihal's own use case. Issues added when M1 ends. |
| M3 Deploy on Cloudflare | Go live on Cloudflare, Fireworks.ai for production models, own Slack branding (MARKEYE-172). Then Slack Brain is done. |
| Parked: Render hosting (for Discord Brain) | Not for this repo. Moves to the future Discord Brain Linear project. |
| Parked: Discord (for Discord Brain) | Not for this repo. Moves to the future Discord Brain Linear project. |

Do not add issues to the two parked milestones in this project.

Future work goes in as a new milestone, a new phase label, or a Backlog issue. Ask Nihal which one.

## Rules
- Do not create or cancel issues unless Nihal says so. Exception: new work found during a task gets an issue with label `discovered`, and Nihal is told.
- When a piece of work starts: move its issue to In Progress and update `build-queue.md` first, then do the work.
- When it ends: move the issue, add a short comment with the commit or PR link, update `build-queue.md`.
- Branch names come from the issue (`markeye-<number>`). Never name a branch after an issue that does not exist.
- PR body: `Fixes MARKEYE-<n>` or `Refs MARKEYE-<n>`.

## CodeRabbit and Linear
CodeRabbit is connected to Linear (team `MARKEYE`). It reads the linked issue during each review and checks that the PR does what the issue asks. Write issues so this check works:
- Every issue (and every new project or milestone) gets a short "What" and a "Done when" list of checks anyone can verify.
- Keep the issue up to date when the plan changes, before pushing the code, so CodeRabbit checks against the current plan.
- When CodeRabbit says the PR misses part of the issue, either finish that part or write in the issue why it moved to another issue.
- CodeRabbit can create Linear issues from a PR comment. The same rule applies: only when Nihal says so, or with label `discovered` and Nihal is told.
- After each merge, add lessons from the CodeRabbit review to `docs/my-setup/learnings.md`, so we learn from every PR.
