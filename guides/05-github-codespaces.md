# 5. GitHub Codespaces — run the frontend in the cloud

**Codespaces** is a full development environment (VS Code + a Linux machine + Node.js)
that runs in the cloud, in your browser. You don't install Node or anything locally —
you edit and run the web app in Codespaces, and it forwards the running app back to your
browser.

> You need a **GitHub account**. Free accounts include a monthly allowance of Codespaces
> hours, which is plenty for this project.

## Step 1 — Get the project onto GitHub
Codespaces launches from a GitHub repository.
1. Create a repo on **https://github.com/new** (e.g. `inventory-catalog`).
2. Push this `demo/` project to it (or upload the files via the GitHub web UI).
   If you're new to git, GitHub's "uploading files" web interface works fine.

## Step 2 — Open a Codespace
1. On your repo page, click the green **Code** button → **Codespaces** tab →
   **Create codespace on main**.
2. Wait ~1 minute. A VS Code editor opens in your browser with all your files and a
   terminal at the bottom.

## Step 3 — Run the web app
In the Codespaces **terminal** (bottom panel):
```bash
cd frontend
npm install      # downloads dependencies (first time only, ~1 min)
npm run dev      # starts the app
```
Vite prints a local URL like `http://localhost:5173/`.

## Step 4 — Open the forwarded app in YOUR browser
This is the key Codespaces concept: the app runs on the cloud machine, but **MetaMask
lives in your own browser**, so you must open the app through Codespaces' **port
forwarding**.
1. A popup says *"Your application running on port 5173 is available"* → click
   **Open in Browser**.
   (Or use the **Ports** tab at the bottom, find port 5173, and click the globe icon.)
2. A new browser tab opens the app **in your local browser**, where MetaMask can pop up.

> Our `vite.config.ts` already sets `server: { host: true }`, which is what lets
> Codespaces forward the port. You don't need to configure anything.

## Stopping / resuming
- Closing the tab just pauses the Codespace; reopen it from the repo's **Code →
  Codespaces** list. Your files and installed packages are still there.
- To fully stop billing time, use **Codespaces** menu → **Stop current codespace**.

### Prefer to run locally instead?
You can skip Codespaces and run the same commands on your own computer if you have
**Node.js 18+** installed (https://nodejs.org). Everything else is identical.

➡️ Next: [06-frontend-wagmi.md](./06-frontend-wagmi.md)
