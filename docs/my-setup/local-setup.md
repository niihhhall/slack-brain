# Local setup runbook (Windows, free plan)

End state: your own Company Brain bot in a Slack sandbox workspace, running on your PC.

Every command starts with `cd` into the project, because PowerShell opens in your home folder.

## 1. Install packages
```powershell
cd "c:\Users\nihal\Desktop\Build\companybrain"; bun install
```

## 2. Add your keys
Open `c:\Users\nihal\Desktop\Build\companybrain\.dev.vars` and fill in:
- `SUPERMEMORY_API_KEY`: from https://console.supermemory.ai
- `MODEL_API_KEY`: one Anthropic, OpenAI, Google, xAI or OpenRouter key

Or give the keys to Kiro to add. Never paste keys into any other file.

## 3. Start the tunnel (terminal 1)
Slack's servers must reach your PC. The free Cloudflare tunnel does this.
```powershell
cd "c:\Users\nihal\Desktop\Build\companybrain"; cloudflared tunnel --url http://localhost:8787
```
Copy the `https://....trycloudflare.com` URL it prints. Keep this window open.

## 4. Set the public URL
Put the tunnel URL in `.dev.vars`:
```
PUBLIC_URL="https://your-tunnel-name.trycloudflare.com"
```

## 5. Start the app (terminal 2)
```powershell
cd "c:\Users\nihal\Desktop\Build\companybrain"; bun run dev
```
Keep this window open. Check that `<PUBLIC_URL>/health` shows `{"ok":true}` in the browser.

## 6. Create the Slack sandbox
1. Join the free Slack developer program: https://api.slack.com/developer-program
2. Open **Sandboxes** and create one. Open it in Slack.

## 7. Create the Slack app
1. Open `<PUBLIC_URL>/setup` in the browser. It checks your keys and shows a Slack app manifest with your URLs filled in.
2. Go to https://api.slack.com/apps, click **Create New App**, then **From a manifest**.
3. Pick your sandbox workspace and paste the manifest.
4. Copy the Slack credentials it asks for back into the `/setup` page.

## 8. Sign in and install
1. Open `<PUBLIC_URL>/` and sign in with Slack. The first person to sign in owns the deployment.
2. Click **Install to Slack** and pick the sandbox workspace.
3. Send the bot a DM: "hi".

## Every time you restart
The free tunnel URL changes on every restart. Then:
1. Put the new URL in `PUBLIC_URL` in `.dev.vars`.
2. Restart `bun run dev`.
3. Update the URLs in the Slack app (open `/setup` for the new manifest, or edit Event Subscriptions, Interactivity and OAuth redirect URLs at https://api.slack.com/apps).

## Troubleshooting
| Problem | Check |
|---|---|
| `/setup` does not load | Is `bun run dev` running? Is the tunnel window open? Is `PUBLIC_URL` the current tunnel URL? |
| Slack says the Request URL is not verified | Tunnel down, old URL in the Slack app, or wrong signing secret. Fix, then click **Retry** in Event Subscriptions. |
| Bot never replies | Look at the `bun run dev` window. No requests means Slack cannot reach you. A 401 means a signing secret mismatch. |
| Long answers stop early | Free plan limit of 50 outside calls per request. |
| Sandbox tools fail | The free plan needs `DAYTONA_API_KEY` in `.dev.vars`. |
| Strange errors after a pull | Run `bun install` again. |
| `bun run dev` stops with `EBUSY: resource busy or locked, rm ... dist/web` | Windows locks the build folder when files change while the app runs (for example a branch switch). Stop the app with `x` or Ctrl+C, then run `bun run dev` again. |
