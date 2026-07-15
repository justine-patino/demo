# 2. Sepolia testnet & getting free test ETH

## What is a testnet?
Deploying a contract and sending transactions costs **gas**, paid in ETH. On the real
Ethereum network that's real money. A **testnet** is a full practice copy of Ethereum
that uses **worthless test coins**, so you can learn and experiment for free.

**Sepolia** is the recommended Ethereum testnet today. Its coins are called
**SepoliaETH** and have no real value.

## Why you need it
- To **deploy** the inventory contract you need a little SepoliaETH for gas.
- Each **Add item / Update item** transaction also costs a tiny bit of gas.
- Reading data (viewing items) is **free** — no gas, no transaction.

## Get free SepoliaETH from a faucet
A "faucet" is a website that sends you free test coins.

1. Copy your **account address** from MetaMask (click the account name to copy, e.g.
   `0x9a3f…c21b`).
2. Visit a Sepolia faucet and paste your address. Popular ones:
   - **Google Cloud Web3 faucet** — https://cloud.google.com/application/web3/faucet/ethereum/sepolia
   - **Alchemy Sepolia faucet** — https://www.alchemy.com/faucets/ethereum-sepolia
   - **sepoliafaucet.com**
   (Some ask you to sign in or solve a captcha to prevent abuse. Try another if one is dry.)
3. Wait ~15–60 seconds. Your MetaMask balance (on the **Sepolia** network) should show a
   fraction of an ETH, e.g. `0.05 SepoliaETH`. That's plenty for this project.

## Confirming things on the block explorer
**https://sepolia.etherscan.io** is a search engine for the Sepolia blockchain. Paste
your address or a transaction hash to see its status ("Success"), gas used, etc. You'll
use it to confirm your contract deployed.

➡️ Next: [03-vyper.md](./03-vyper.md)
