# Learnings log (M1 Use it)

Update this every week while we use the bot. It feeds M2 and the future client offer.

## Weekly log
| Week | What helped | Time saved | Wrong or weak answers | Notes |
|---|---|---|---|---|
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| 3 |  |  |  |  |
| 4 |  |  |  |  |

## Test results
| Check | Pass or fail | Notes |
|---|---|---|
| Replies to DM |  |  |
| Replies to mention |  |  |
| Remembers an older decision |  |  |
| Speaks up without a mention |  |  |
| Private channel stays private |  |  |
| Says when it does not know |  |  |
| Tool action: Linear |  |  |
| Tool action: GitHub |  |  |
| Tool action: Google |  |  |

## Monthly cost
| Service | Plan | Cost per month |
|---|---|---|
| Cloudflare | Free | 0 |
| supermemory |  |  |
| AI model |  |  |
| Daytona (optional) |  |  |

## Ideas for M2 (build for myself)
- 

## Ideas for clients
- 

## Setup steps that were hard
- The free quick tunnel gets a new address on every restart. Each time, the Slack app manifest needs the new address in 4 places.
- Windows locks the `dist/web` folder when files change while `bun run dev` runs (EBUSY). Stop the app before a branch switch or a code edit.

## Lessons from reviews and builds (2026-11-01)
- **Memory speed:** the bot asked supermemory for "instant" memory, but one helper dropped the setting (MARKEYE-168). New memories took more than 16 minutes, after the fix 25 seconds. Always check that an option really reaches the API.
- **Recall within seconds:** a shorter save wait (20 seconds) plus reading recent channel messages gives answers about new facts within seconds (MARKEYE-169).
- **Privacy needs fresh data:** CodeRabbit found that a cached "this channel is public" note could be stale. The fix: check with Slack live, and leave a channel out when its privacy is unknown.
- **Review rounds:** PR #4 needed 5 CodeRabbit rounds (6, 1, 3, 3 and 3 findings). Each round found smaller items. Rule since then: after 4 rounds, Nihal decides.
- **Safe merge:** a merge failed because `main` had moved (a second session pushed to it), and the branch was deleted before the merge was confirmed. It was restored from its last commit. Rule since then: check `CLEAN` before the merge, confirm `MERGED` before the cleanup, and run one session per repo.
- **PR edits:** editing a PR body by cutting text at a marker can wipe the whole body. Write the full body from a file instead.
- **Branding (MARKEYE-172, PR #6):** CodeRabbit found what a text search missed: a cached alias list that ignored the new name, a signup button and an approval card logo that still pointed at supermemory. Search for URLs and image links too, not only names. Put new files next to upstream files instead of overwriting them (`slack-brain-icon.png`), so upstream merges stay easy.
- **Quick tunnel:** the free tunnel can stop without warning. Each restart gives a new address, so `PUBLIC_URL` and the Slack manifest must change too.
