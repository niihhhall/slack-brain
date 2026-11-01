<!-- Changed by Nihal Mishra, 2026-11-01 (MARKEYE-171, MARKEYE-172): rewritten for Slack Brain by Markeye. Original README by supermemory. -->
<h1 align="center">Slack Brain</h1>

<p align="center">
  <strong>An AI teammate in Slack that remembers what your team decides, answers from your own conversations, and gets work done in your tools.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/repo-private-555?style=flat-square" alt="Private repo" />
  <img src="https://img.shields.io/badge/built%20by-Markeye-0b5cff?style=flat-square" alt="Built by Markeye" />
  <img src="https://img.shields.io/badge/platform-Slack-4A154B?style=flat-square&logo=slack&logoColor=white" alt="Slack" />
  <img src="https://img.shields.io/badge/runs%20on-Cloudflare%20Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/tests-64%20passing-2ea44f?style=flat-square" alt="64 tests passing" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue?style=flat-square" alt="Apache 2.0" /></a>
</p>

<p align="center">
  Built by <strong>Markeye</strong> for our own team and for our clients.
</p>

---

## Contents
- [About](#about)
- [Features](#features)
- [How it works](#how-it-works)
- [How we use it at Markeye](#how-we-use-it-at-markeye)
- [For clients](#for-clients)
- [Install and run](#install-and-run)
- [How to use it](#how-to-use-it)
- [Tests](#tests)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## About

### The problem
A team's knowledge is spread across Slack threads, docs, tickets and people's heads. Decisions get made in a thread and are hard to find a week later. One person knows how something works, and they are away. New people ask the same questions again. Time goes into hunting for answers instead of doing the work.

### What it is
Slack Brain is a teammate that lives in Slack. It reads the channels it is in, remembers decisions, owners and context, and answers questions from what your team actually said. It can also act in your tools, for example open a Linear issue, and it can speak up in a conversation when it knows the answer.

### Why we built it
At **Markeye** we wanted one place that remembers everything our team decides, without anyone writing notes. We use it ourselves first, learn what works, and then set it up for clients who have the same problem.

### Challenges we solved
- **Memory was too slow.** A new fact took 3 to 4 minutes, and sometimes more than 16, before the bot could recall it. We fixed a setting that was never sent to the memory service and shortened the save wait. A fact posted in a channel can now be answered within seconds.
- **Privacy had to stay strict with the speed fix.** Answers from fresh messages use the same access rules as memory, and the bot asks Slack live whether a channel is still public before it uses it.
- **It runs on free plans while we test.** The bot works with free AI models and the free memory plan, so testing costs nothing.

## Features
| | |
|---|---|
| 🧠 **Remembers** | Decisions, projects, owners and context from the channels it is in. Nobody has to write anything down. |
| 💬 **Answers from your team** | From your own conversations and connected tools, not from guesswork. |
| ⚡ **Fast recall** | A fact posted seconds ago can already be answered. It becomes a lasting memory in about 30 seconds. |
| 🔒 **Private by design** | It only reads with the asker's own access (see below). |
| 🛠️ **Acts in your tools** | Linear, GitHub, Notion, Google Workspace and more, always under the asker's own connection. |
| 📣 **Speaks up** | Joins a conversation when it knows the answer. You set how chatty it is. |
| 🌙 **Works on a schedule** | Digests to a channel or a DM, and research on its own. |
| 🎓 **Learns your way** | Skills teach it your processes, formats and voice. |
| 📊 **Dashboard** | A web page with a live graph of what it remembers, plus settings for tools, models, skills and automations. |

### Privacy rules
| Where you ask | What it can use |
|---|---|
| A public channel | The shared team memory |
| A private channel | That channel's memory plus the shared team memory |
| Your DMs with the bot | Your personal memory, every private channel you are in, and the shared team memory |

It never reads DMs between people, and it never reads a private channel unless someone invites it there.

## How it works
1. Your team talks in Slack as usual.
2. About 20 seconds after a channel goes quiet, the bot picks out what is worth keeping (decisions, owners, commitments) and saves it as memory.
3. Someone asks a question, in a channel or in a DM.
4. The bot searches the memory and the latest channel messages, using only what the asker is allowed to see.
5. It answers, and names where the answer came from. If it does not know, it says so.

## How we use it at Markeye
| Use | Example question in Slack |
|---|---|
| Team memory | "What did we decide about the outreach copy last week?" |
| Owners | "Who owns client invoicing?" |
| Client details | "What did we agree with this client about pricing?" |
| Channel status | "What happened in the alerts channel today?" |
| Actions | "Create a Linear issue for this bug." |
| Digests | A Monday summary of last week in `#company-brain` |
| New teammates | "How do we run lead generation?" answered from past chats |

## For clients
We set up one separate Slack Brain for each client, on the client's own Slack and accounts, so their data never sits with us. We connect their tools, teach it their processes, and support it after launch. Teams on Discord will get Discord Brain, a separate product.

## Install and run
You need Bun, a Cloudflare account (the free plan works), a supermemory key, one AI model key and a Slack workspace.

1. Install the packages: `bun install`
2. Copy `.dev.vars.example` to `.dev.vars` and add your keys.
3. Start the app: `bun run dev`
4. Start a tunnel so Slack can reach your computer, and put its address in `PUBLIC_URL`.
5. Open `/setup` on the tunnel address and follow the steps to create the Slack app and install the bot.

Step by step guide for Windows: [`docs/my-setup/local-setup.md`](docs/my-setup/local-setup.md). All settings, commands and the Cloudflare deploy: [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).

Your keys stay in `.dev.vars` on your computer, or in Cloudflare secrets when deployed. They never go in the code or in this README.

## How to use it
- **Ask in a DM:** open the bot's DM in Slack and ask, for example, "What did we decide about project tracking, and who owns it?"
- **Ask in a channel:** mention the bot, or just ask. It speaks up when it knows the answer.
- **Dashboard:** open the app's address and sign in with Slack to see the memory graph and change settings.
- **Connect tools:** on the dashboard, connect Linear, GitHub, Google and others, then ask the bot to act in them.
- **Teach it:** add skills and a workspace prompt to set how it works and sounds.

More examples: [`docs/guide/use-cases/overview.md`](docs/guide/use-cases/overview.md).

## Tests
```sh
bun run check-types
bun run test
```
Today: 14 test files pass with 64 tests. 2 older test files do not load yet (tracked in our backlog). Before each release we also test in Slack: speed (a fact asked about seconds after posting) and privacy (a private channel without the bot stays invisible).

## Roadmap
| Milestone | Status |
|---|---|
| M1 Use it: run it, test it, use it daily at Markeye | In progress |
| M2 Build for ourselves: changes from what M1 teaches us | Next |
| M3 Deploy on Cloudflare: go live, production models, our own branding in Slack | Started: the bot is named Slack Brain in Slack, with a placeholder icon (done). Next: deploy |

Slack Brain is Slack only. A separate product for Discord, **Discord Brain**, will start later in its own repo, copied from Slack Brain once it is live.

Work is tracked in Linear (team Markeye, project Slack Brain). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Contributing
This repo is private. Team members follow [CONTRIBUTING.md](CONTRIBUTING.md): one Linear issue per change, a branch named after it, and a CodeRabbit reviewed pull request for any code.

## Credits
- **supermemory:** Slack Brain is built on Company Brain, which was created by [supermemory](https://supermemory.ai) and open sourced at [supermemoryai/company-brain](https://github.com/supermemoryai/company-brain) under the Apache 2.0 license. All credit for the original product and code goes to them. Our changes build on their work. The bot also uses the supermemory service to store and search memory. We are not linked to or supported by supermemory.
- **Open source tools:** Cloudflare Workers, Hono, Drizzle ORM, the Vercel AI SDK, React, Tailwind CSS and Bun.
- **README guide:** this README follows ["How to Write a Good README File for Your GitHub Project"](https://www.freecodecamp.org/news/how-to-write-a-good-readme-file/) by Hillary Nyakundi on freeCodeCamp.

## License
Licensed under the [Apache License 2.0](LICENSE), the same license as the original code. Files we changed from the original carry a short "Changed by" note.
