# Contributing

This repo is private and belongs to Markeye. These steps keep every change easy to review and easy to follow later.

## Before you start
1. Pull the latest `main` and read `.kiro/steering/build-queue.md`. It shows what is being built now.
2. Only one person or session changes the repo at a time. Two at once can move `main` under an open pull request.
3. Make sure a Linear issue exists for the work (team Markeye, project Company Brain), with a short "What" and a "Done when" list. Move it to In Progress.

## Making a change
- **Docs only** (`.md` files, `docs/`, `.kiro/steering/`): commit and push straight to `main`.
- **Code or config** (`.ts`, `.tsx`, `package.json`, `wrangler.jsonc`, `.coderabbit.yaml`, CI): use a branch named `markeye-<n>` and open a pull request.
- If you change a file that came from the original supermemory repo, add a comment: `Changed by <name>, <date> (MARKEYE-<n>): <why>`.
- Never commit keys or `.dev.vars`. Keys live in `.dev.vars` locally and in Cloudflare secrets when deployed.
- No en dashes or em dashes in text, comments or commit messages.

## Before you open a pull request
```sh
bun run check-types
bun run test
```
Both must pass, apart from the 2 known test files that do not load (MARKEYE-164).

## The pull request
- Title: short plain English, a type first, the issue key last. Example: `fix: keep private channels private (MARKEYE-170)`.
- Body: What, Why, How it was tested, `Fixes MARKEYE-<n>` and the issue link `https://linear.app/markeye/issue/MARKEYE-<n>`. The template fills in these headings.

## Review
CodeRabbit reviews every pull request. Fix each comment, or reply with the reason when it does not apply. Then post `@coderabbitai review`. After 4 rounds, the owner decides how to finish. The full routine is in `.kiro/steering/review.md`.

## After the merge
1. Confirm the pull request shows as merged, then delete the branch.
2. Move the Linear issue to Done, with a comment that links the pull request.
3. Update `build-queue.md`, the README, the GitHub description and topics, and `CHANGELOG.md`.
4. Add any lesson worth keeping to `docs/my-setup/learnings.md`.

More technical detail: [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).
