# PR review routine

Reviewers on every PR: CodeRabbit (main reviewer) and GitHub Copilot (second opinion). Nihal decided on 2026-11-01 to keep both.

CodeRabbit house rules live in `.coderabbit.yaml` at the repo root. Change them through a PR like any config.

## Before opening a PR
1. The Linear issue exists, is In Progress, and has a "Done when" list. CodeRabbit reads the issue and checks the PR against it.
2. The branch is `markeye-<n>`.
3. `bun run check-types` and `bun run test` pass locally (apart from the 2 known load failures in MARKEYE-164).
4. The pull request title uses short, plain English and ends with `(MARKEYE-<n>)`. The pull request body includes What, Why, How it was tested, either `Fixes MARKEYE-<n>` or `Refs MARKEYE-<n>`, and the issue URL `https://linear.app/markeye/issue/MARKEYE-<n>`. The "Linear issue linked" check fails unless the body has both the issue reference and the issue URL.

## After opening a PR
1. Wait for the CodeRabbit review (a few minutes). Read the walkthrough, the pre-merge checks and every inline comment. Read Copilot's comments too.
2. For each comment, do one of these:
   - Fix it in a new commit.
   - If it is wrong for this project, reply on the comment with the reason. CodeRabbit saves the reason as a "learning" and uses it in later reviews.
3. Push the fixes, then post `@coderabbitai review` as a new PR comment. Repeat until no open comments remain.
4. CodeRabbit approves the PR when its comments are resolved and the pre-merge checks pass. Only then tell Nihal it is ready to merge.
5. After merge: move the Linear issue to Done, comment with the PR link, update `build-queue.md`, and add any lesson worth keeping to `docs/my-setup/learnings.md`.

## Useful PR comment commands
| Command | Use |
|---|---|
| `@coderabbitai review` | Review new commits only. |
| `@coderabbitai full review` | Review the whole PR again. |
| `@coderabbitai summary` | Rewrite the PR summary. |
| `@coderabbitai <question>` | Ask about the PR in plain English. |
| `@coderabbitai fix comments` | CodeRabbit writes fixes. Check them before merge. |
| `@coderabbitai fix-ci` | Fix failed GitHub checks. |
| `@coderabbitai generate unit tests` | Draft tests. Check them before merge. |
| `@coderabbitai create a Linear issue for this` | New Linear issue from a comment. Only with Nihal's ok, or label `discovered`. |
| `@coderabbitai configuration` | Show the settings in use. |
| `@coderabbitai help` | Full command list. |

## Limits
- Each review uses one review from the plan allowance. Do not ask for reviews in a loop without new commits.
- Blast radius, architecture impact and PR security review need the Advanced plan (trial now). Unit tests and Finishing Touches need Team or higher.
