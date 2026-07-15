# Beginner Guides — Inventory Catalog dApp

First time with all of these tools? Read the guides **in this order**. Each one is a
self-contained setup + usage walkthrough. When you've done all of them, the
**integration guide** shows how they connect into one working app.

| # | Guide | What it covers |
|---|-------|----------------|
| 1 | [01-metamask.md](./01-metamask.md) | Install a crypto wallet, create an account, add the Sepolia network |
| 2 | [02-sepolia-testnet.md](./02-sepolia-testnet.md) | What a testnet is, getting free test ETH from a faucet |
| 3 | [03-vyper.md](./03-vyper.md) | The Vyper smart-contract language — enough to read our contract |
| 4 | [04-remix-ide.md](./04-remix-ide.md) | Compiling & deploying the contract in the Remix IDE |
| 5 | [05-github-codespaces.md](./05-github-codespaces.md) | Running the web frontend in a cloud dev environment |
| 6 | [06-frontend-wagmi.md](./06-frontend-wagmi.md) | The React + wagmi app that talks to your contract |
| 7 | [07-instructor-costs-and-safety.md](./07-instructor-costs-and-safety.md) | Is it free? Is it a simulation? Pre-lecture checklist & safety |
| 8 | [08-online-only-setup.md](./08-online-only-setup.md) | Run it all in the browser — the only install is MetaMask |
| ⭐ | [00-integration.md](./00-integration.md) | **How all the pieces fit — the full end-to-end flow** |

## The big picture in one sentence
You write a **smart contract** (Vyper), compile & deploy it to a test blockchain
(**Sepolia**) using an in-browser editor (**Remix**) and a wallet (**MetaMask**), then
run a **web app** (React + wagmi in **Codespaces**) that reads and writes that contract
through the same wallet.

## Vocabulary cheat-sheet
- **Blockchain** — a shared, tamper-resistant database that many computers agree on.
- **Ethereum** — the most popular programmable blockchain; runs "smart contracts".
- **Smart contract** — a program stored on the blockchain. Ours stores inventory items.
- **Testnet (Sepolia)** — a practice copy of Ethereum using worthless test coins, so you
  can experiment without spending real money.
- **Wallet (MetaMask)** — a browser extension that holds your account and signs
  transactions. Think "login + signature" for the blockchain.
- **Gas** — the small fee every write transaction costs. On Sepolia it's paid in free
  test ETH.
- **Transaction (tx)** — any action that changes the blockchain (e.g. adding an item).
  Reading data is free; writing costs gas.
- **ABI** — a JSON description of a contract's functions, so apps know how to call it.
