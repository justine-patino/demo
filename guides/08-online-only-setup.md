# 8. Online-only setup — what you install vs. what stays in the browser

For this lecture we keep **everything online** except one unavoidable piece. Signing
blockchain transactions requires a wallet, and every wallet is an install — so the
**one and only thing you install is MetaMask**. Nothing else touches your computer:
no Node.js, no Vyper compiler, no desktop app, no "download the tool."

## The single install
| Install | Why it can't be avoided |
|---------|--------------------------|
| **MetaMask** (browser extension) | It holds your account and signs every transaction. There is no true no-install wallet. → [01-metamask.md](./01-metamask.md) |

> Can't install a browser extension (locked-down machine)? Use the **MetaMask mobile
> app** instead and connect via its built-in browser or WalletConnect. Still an install,
> but on your phone rather than the lecture computer.

## Everything else — 100% online, nothing to install
| Tool | Use it online at | Replaces installing… |
|------|------------------|----------------------|
| **Remix IDE** | https://remix.ethereum.org | A desktop code editor + Vyper toolchain |
| **Vyper compiler** | *(built into Remix)* | Installing Vyper/Python locally |
| **GitHub Codespaces** | your repo → **Code ▸ Codespaces** | Installing Node.js + running the frontend locally |
| **Sepolia faucet** | see [02](./02-sepolia-testnet.md) | — |
| **Etherscan explorer** | https://sepolia.etherscan.io | — |

## The online path, start to finish
1. **Install MetaMask**, switch it to **Sepolia**, claim test ETH from a faucet.
   → [01](./01-metamask.md) · [02](./02-sepolia-testnet.md)
2. **Contract:** open **Remix online**, paste the Vyper file, compile, deploy to Sepolia
   via *Injected Provider - MetaMask*. Copy the address. → [04](./04-remix-ide.md)
3. **Frontend:** open a **Codespace** (cloud), paste the address into
   `frontend/src/contract.ts`, run `npm install && npm run dev`, open the forwarded port.
   → [05](./05-github-codespaces.md) · [06](./06-frontend-wagmi.md)

Steps 2 and 3 run **entirely in browser tabs** — the Codespace does the `npm install`
on a cloud machine, not on the attendee's computer.

## Don't accidentally install things
- In **Codespaces**, run the `npm` commands **inside the Codespaces terminal** (the panel
  at the bottom of the cloud VS Code) — *not* a terminal on your own computer. If you
  never installed Node locally, there's nothing to install now.
- You do **not** need the Remix Desktop app, a local Vyper install, or a local wallet
  file. If a page offers a "download desktop version," you can ignore it.
- The frontend's `contract.ts` is edited **in the Codespace's editor**, online.

## One caveat about Codespaces + MetaMask
Codespaces runs the app on a cloud machine, but **MetaMask lives in your own browser**.
So you must open the app through the Codespaces **forwarded port link** (guide 5) — that
opens it in your local browser, where MetaMask can pop up. Reading items works either
way; signing transactions only works from the forwarded link.

⬅️ Back to the [guides index](./README.md) · big picture: [00-integration.md](./00-integration.md)
