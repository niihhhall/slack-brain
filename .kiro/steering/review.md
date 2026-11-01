# PR review routine

Reviewer on every PR: CodeRabbit only. Nihal decided on 2026-11-01 (later the same day) not to use GitHub Copilot as a reviewer. Do not request Copilot reviews.

CodeRabbit house rules live in `.coderabbit.yaml` at the repo root. Change them through a PR like any config.

## Before opening a PR
1. The Linear issue exists, is In Progress, and has a "Done when" list. CodeRabbit reads the issue and checks the PR against it.
2. The branch is `markeye-<n>`.
3. `bun run check-types` and `bun run test` pass locally (apart from the 2 known load failures in MARKEYE-164).
4. The pull request title uses short, plain English and ends with `(MARKEYE-<n>)`. The pull request body includes What, Why, How it was tested, either `Fixes MARKEYE-<n>` or `Refs MARKEYE-<n>`, and the issue URL `https://linear.app/markeye/issue/MARKEYE-<n>`. The "Linear issue linked" check fails unless the body has both the issue reference and the issue URL.

## After opening a PR
1. Wait for the CodeRabbit review (usually 5 to 30 minutes). Read the walkthrough, the pre-merge checks and every inline comment.
2. For each comment, do one of these:
   - Fix it in a new commit.
   - If it is wrong for this project, reply on the comment with the reason. CodeRabbit saves the reason as a "learning" and uses it in later reviews.
3. Push the fixes, then post `@coderabbitai review` as a new PR comment. Repeat until no open comments remain.
4. **Round limit: 4 review rounds.** If findings remain after round 4, stop and show Nihal the open findings in plain words (size, and what they mean in practice). Nihal decides: fix and merge, fix and review again, or merge and log the rest as a Backlog issue. Never start round 5 without his answer.
5. CodeRabbit approves the PR when its comments are resolved and the pre-merge checks pass. Only then tell Nihal it is ready to merge. Merge only when Nihal says so.
6. **Merge safely:**
   - Before merging, check that `main` has not moved (`gh pr view <n> --json mergeStateStatus` must show `CLEAN`). If it moved, update the branch first.
   - After `gh pr merge`, confirm the PR state is `MERGED` before any cleanup.
   - Only then delete the branch and the work folder, and switch the app folder back to `main`.
7. After merge: move the Linear issue to Done, comment with the PR link, update `build-queue.md`, and add any lesson worth keeping to `docs/my-setup/learnings.md`.
8. **Always update the README, `CHANGELOG.md`, the GitHub description and the topics** (Nihal's standing rule, 2026-11-01). Do this after every merge, every reached milestone and every serious or necessary task, also for docs only work. Use `gh repo edit --description "..." --add-topic a,b --remove-topic c` and check with `gh repo view --json description,repositoryTopics`.

## One session per repo
Run only one Kiro session that changes this repo at a time. Two sessions pushing to `main` at once moved `main` under an open PR on 2026-11-01 and made a merge fail. Before starting work, pull `main` and read `build-queue.md`.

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
