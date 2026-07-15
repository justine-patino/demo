# 1. MetaMask — your blockchain wallet

MetaMask is a browser extension that holds your Ethereum account and **signs
transactions**. Every time your app writes to the blockchain, MetaMask pops up and asks
you to confirm. Nothing happens on-chain without your approval.

> ⚠️ **Safety first:** A wallet's *secret recovery phrase* (12 words) controls all its
> money. For this project you're only using a **test** network with worthless coins, so
> there's no real risk — but never share a recovery phrase, and never put a phrase that
> guards real funds into a website.

## Install
1. Go to **https://metamask.io/download** in Chrome, Brave, Edge, or Firefox.
   (Only install from the official site.)
2. Add the extension. Pin it so you can find it (puzzle-piece icon → pin MetaMask).

## Create an account
1. Click the MetaMask icon → **Create a new wallet**.
2. Set a password (this unlocks the extension on this computer).
3. It shows a **Secret Recovery Phrase** — write it on paper and keep it. For this test
   project you can even create a throwaway wallet; just don't reuse it for real money.
4. Confirm the phrase. You now have an account with an **address** like
   `0x9a3f…c21b` — that's your public ID, safe to share.

## Add the Sepolia test network
MetaMask starts on "Ethereum Mainnet" (real money). We want **Sepolia** (test money).

1. Open MetaMask → click the **network dropdown** at the top-left.
2. Toggle **"Show test networks"** on (Settings → Advanced if you don't see it).
3. Select **Sepolia** from the list.

Your balance will show **0 SepoliaETH**. Next guide fixes that.

## What you'll do with it later
- In **Remix**, choose *Injected Provider - MetaMask* so Remix deploys using this wallet.
- In the **web app**, click *Connect* and MetaMask links your account to the site.
- Every *Add item* / *Update item* triggers a MetaMask confirmation popup.

➡️ Next: [02-sepolia-testnet.md](./02-sepolia-testnet.md)
