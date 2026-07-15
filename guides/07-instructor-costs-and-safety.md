# 7. Costs & safety — notes for instructors / demo hosts

Everything in this project is **free** and runs on a **test network with worthless
coins**. Nothing here can cost real money *as long as you stay on Sepolia*. This page
collects the practical "don't get caught out during a live lecture" tips.

## Is it all free? — yes
| Tool | Cost | Notes |
|------|------|-------|
| MetaMask | Free | Browser extension. |
| Vyper + Remix IDE | Free | Runs in the browser, no account, no install. |
| Sepolia testnet | Free | Real blockchain, but **SepoliaETH has no monetary value** and can't be cashed out. |
| Faucet (test ETH) | Free | May rate-limit / require sign-in — see below. |
| Sepolia Etherscan | Free | Block explorer to show txns landing on-chain. |
| GitHub Codespaces | Free tier | Monthly hour allowance; a demo uses minutes. Stop it when done. |

## Is it a simulation? — effectively yes
Sepolia is a **real, shared blockchain**, not a local fake — so students see genuine
deployments and transactions. But the coins are valueless practice tokens, so it behaves
as a risk-free sandbox. This is the ideal middle ground for teaching: *real* mechanics,
*zero* financial stakes.

## The one hard rule
> 🔴 **Stay on the Sepolia network the entire time.** The only way to spend real money is
> to accidentally switch MetaMask to **Ethereum Mainnet**. Check the network dropdown at
> the top of MetaMask before every deploy/transaction. If it says "Sepolia", you're safe.

## Before the lecture — a short checklist
- [ ] **Create a throwaway wallet** just for the demo (don't use one holding real funds).
      Its recovery phrase is still real security — treat it as such, but there's nothing
      of value to lose.
- [ ] **Pre-claim test ETH the day before.** Faucets sometimes rate-limit, show a captcha,
      or run dry. Claiming ahead means you're not troubleshooting a faucet live in front
      of the class. A tiny amount (e.g. 0.05 SepoliaETH) is plenty.
- [ ] **Keep 2–3 faucet links handy** as backups (see [02-sepolia-testnet.md](./02-sepolia-testnet.md)).
- [ ] **Deploy the contract once beforehand** and note the address, so if live deployment
      hits a snag you can fall back to the already-deployed contract.
- [ ] If using Codespaces, **spin it up and run `npm install` in advance** so the first-run
      download doesn't eat lecture time.

## Safety notes worth saying out loud to students
- **Never share a secret recovery phrase**, and never type one that guards real money into
  a website. (On a testnet there's nothing to steal, but the habit matters.)
- **Test coins are not real money** and can't be sold or converted — ignore anyone who
  offers to "buy" your SepoliaETH; that's a scam pattern.
- **Only install MetaMask from https://metamask.io** and use Remix only at
  https://remix.ethereum.org — phishing clones of both exist.

## Keeping costs at exactly zero
- **Codespaces:** stop the codespace when finished (Codespaces menu → *Stop current
  codespace*) so it doesn't idle against your monthly allowance. Or skip it entirely and
  run the frontend locally with Node.js — also free (see [05-github-codespaces.md](./05-github-codespaces.md)).
- **Everything else** has no usage meter — deploy and transact on Sepolia as many times as
  you like.

⬅️ Back to the [guides index](./README.md) · big picture: [00-integration.md](./00-integration.md)
