# Changelog

All notable changes to this repo. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are in YYYY-MM-DD.

## [Unreleased]

### Changed
- The bot is called **Slack Brain** in Slack: app and bot name, description, greetings, welcome and goodbye messages, account link buttons, the setup page and the name shown on tool login screens. New placeholder icon. The name lives in one file, `src/config/brand.ts`. People can still call the bot "company brain" or "supermemory". Removed an unused supermemory beta shutdown notice (MARKEYE-172).
- Renamed the product and repo to **Slack Brain** (`niihhhall/slack-brain`). Slack only, on Cloudflare. Render hosting and Discord moved out to a future separate Discord Brain repo. New milestone M3 Deploy on Cloudflare.

### Added
- README rewritten for Company Brain by Markeye, with full credit to supermemory. Developer guide moved to `docs/DEVELOPMENT.md`. Added `CONTRIBUTING.md`, this changelog and a pull request template (MARKEYE-171).

## 2026-11-01

### Added
- Recall new channel facts within seconds: the save wait is now a setting `CHANNEL_OBSERVE_DELAY_SECONDS` (default 20 seconds, was a fixed 3 minutes), and memory search also reads the latest channel messages with the same privacy rules. Public channels are checked live with Slack before use (MARKEYE-169, PR #4).
- `OPENROUTER_MODEL` setting: send every OpenRouter compatible call to one model, for example a free one (MARKEYE-165, PR #1).
- CodeRabbit house rules in `.coderabbit.yaml` and the review routine in `.kiro/steering/review.md` (MARKEYE-170, PR #5).
- Steering files, local setup runbook and learnings log for the Markeye team (MARKEYE-156).

### Fixed
- New memories stayed unsearchable for more than 16 minutes because the "instant" memory setting was never sent to supermemory. Now about 25 seconds (MARKEYE-168, PR #3).
- supermemory rejected the shared memory rules because they were longer than 1,500 characters. The rules are shorter and capped now (MARKEYE-167, PR #2).

## 2026-11-01 (start)
- Private copy of [supermemoryai/company-brain](https://github.com/supermemoryai/company-brain) at commit `ef8a45e`.
