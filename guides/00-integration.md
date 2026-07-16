# ⭐ Integration — how all the pieces fit together

You've set up each tool individually. This guide shows how they connect into **one
working inventory catalog dApp**, and the exact order to do things.

## How the pieces relate
```
         you write it                 you deploy it via
   ┌───────────────────┐        ┌──────────────────────────┐
   │  Vyper contract   │        │   Remix IDE (browser)    │
   │ inventory_catalog. │──────▶ │  compiles + deploys     │
   │       .vy         │        └────────────┬─────────────┘
   └───────────────────┘                     │ signs & pays gas
                                             ▼
                                   ┌──────────────────────┐
                                   │   MetaMask wallet    │
                                   │  (on Sepolia network)│
                                   └──────────┬───────────┘
                                              │ deploys to
                                              ▼
                                   ┌──────────────────────┐
                                   │   Sepolia testnet    │  ◀── free test ETH
                                   │  (the blockchain)    │      from a faucet
                                   └──────────┬───────────┘
                                              ▲  reads items / sends txns
                                              │  (via the SAME MetaMask)
                          ┌───────────────────┴─────────────────┐
                          │  Frontend: React + wagmi + viem     │
                          │  running in GitHub Codespaces       │
                          │  (knows the contract's ADDRESS+ABI) │
                          └─────────────────────────────────────┘
```

**The link that connects the two halves** is the deployed contract's **address + ABI**.
Remix gives it to you; you paste it into the frontend (`frontend/src/contract.ts`). That's
literally how the web app finds your contract on the blockchain.

## The end-to-end flow (do it in this order)
1. **Wallet ready** — Install MetaMask, switch to **Sepolia**. → [01](./01-metamask.md)
2. **Get gas** — Claim free SepoliaETH from a faucet. → [02](./02-sepolia-testnet.md)
3. **Understand the contract** — Skim the Vyper file. → [03](./03-vyper.md)
4. **Deploy** — In Remix: activate Vyper plugin, compile, deploy via *Injected Provider -
   MetaMask*. **Copy the deployed address.** → [04](./04-remix-ide.md)
5. **Wire the app** — Paste that address into `frontend/src/contract.ts`
   (`INVENTORY_ADDRESS`). Copy the ABI too *only if you changed the contract*. → [06](./06-frontend-wagmi.md)
6. **Run the UI** — In Codespaces: `cd frontend && npm install && npm run dev`, open the
   forwarded port in your browser. → [05](./05-github-codespaces.md)
7. **Use it** — Connect MetaMask (Sepolia), **Add item** → confirm → it appears; **Update
   item** → confirm → it changes.

## Why the order matters
- You must **deploy before running the UI**, because the UI needs the contract's address.
  A fresh clone has a placeholder `0x0000…0000` that does nothing.
- The **same MetaMask account** is used in both Remix (to deploy) and the web app (to
  read/write). One wallet, one network (Sepolia), throughout.

## End-to-end sanity check
| Step | You should see |
|------|----------------|
| Deploy in Remix | Contract listed under "Deployed Contracts"; tx shows **Success** on sepolia.etherscan.io |
| `add_item` in Remix | `item_count` returns `1`; `items(0)` returns your values |
| Paste address, run UI | App loads, shows your item(s) in the list |
| Add item in the UI | MetaMask popup → confirm → new item appears after it's mined |
| Update item in the UI | MetaMask popup → confirm → the row's qty/price change |

If any step fails, jump to the **Common hiccups** section of
[06-frontend-wagmi.md](./06-frontend-wagmi.md) — it's almost always a missing contract
address, wrong network, or no test ETH.

## What's intentionally simple (and what a real app would add)
- **Anyone can write** — no owner/permission checks. A production catalog would restrict
  who can add/update.
- **Price is a raw integer** — no currency formatting or decimals.
- **Soft delete only** — `remove_item` flags an item inactive (the UI hides it);
  blockchain history is permanent, so data is never truly erased.
- **Public RPC** — fine for a demo; a real app would use its own RPC provider key.

These are all deliberate to keep this a *very simple* first project. You now have the full
loop working — extend it from here.
