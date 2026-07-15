# Building a Simple On-Chain Inventory Catalog (a dApp)
### A hands-on 2-day workshop — Vyper · Remix · Sepolia · MetaMask · Etherscan · Codespaces · React/wagmi

> **How to use this file.** Each `---` is one slide. Bullet lines are what goes *on screen*;
> the 🎤 **Speaker notes**, 🖥️ **Demo**, ✅ **Checkpoint**, and ⚠️ **Watch out** blocks are
> for *you*, the presenter — don't put them on the slide. You can paste this straight into
> [Marp](https://marp.app), [Slidev](https://sli.dev), or reveal.js, or just present from the
> Markdown preview. Timings match your schedule.

**Schedule at a glance**

| Day | Time | Topic |
|-----|------|-------|
| 1 | 1:00–3:00 PM | Remix IDE & the Vyper smart contract |
| 1 | 3:15–4:30 PM | Deploying to Sepolia via MetaMask · finding & calling your contract on Etherscan |
| 2 | 9:00–10:45 AM | How a dApp talks to the contract · Codespaces · connect / read / write |

---

# DAY 1 · SESSION 1
## Remix IDE & Vyper
### 1:00 – 3:00 PM

🎤 Set expectations: "By the end of this block, every one of you will have written a real
smart contract, compiled it, deployed it to a practice blockchain running *inside your
browser*, and clicked its functions to store and read data. No installs yet — everything is
a website."

---

## What we'll build over 2 days

- A tiny **inventory catalog** that lives on a blockchain.
- Each item has: **name**, **SKU**, **quantity**, **price**.
- Anyone can **add** an item and **update** its quantity/price.
- Day 1: the on-chain part (the smart contract).
- Day 2: a web page that talks to it (the "dApp").

🎤 Show the finished app screenshot if you have one. Promise them the payoff: "This little
box on screen is reading and writing to a public blockchain — no server, no database that we
own." Keep it concrete: it's an inventory list, nothing mystical.

---

## Ground-floor vocabulary (we'll reuse these all workshop)

- **Blockchain** — a shared database many computers agree on; very hard to tamper with.
- **Ethereum** — the most popular *programmable* blockchain.
- **Smart contract** — a program stored *on* the blockchain. Ours stores inventory.
- **EVM** (Ethereum Virtual Machine) — the "computer" that runs every contract.
- **dApp** — "decentralized app": a normal web app whose **backend is a smart contract**
  instead of a private server.
- **Gas** — the small fee a *write* costs. Reads are free.

🎤 Don't over-explain each — you'll reinforce them by *doing*. The one to land now: a smart
contract is just a program, and the blockchain is where that program and its data live.
Analogy: "A smart contract is like a shared Google Sheet with rules baked in — except no
single person owns it and nobody can secretly edit the history."

---

## Why a contract instead of a normal server?

| Normal web app | dApp |
|----------------|------|
| Data in *your* database | Data on a public blockchain |
| *You* run the server | The network runs the contract |
| You can change/delete data freely | Rules are enforced by code; history is permanent |
| Users trust *you* | Users trust *the code* (which is public) |

🎤 This is the "why should I care" slide. Emphasize **transparency + permanence**: the code
is public and the data can't be quietly altered. That's the whole selling point of putting
inventory (or land titles, or aid disbursements) on-chain. Tie it to their world if relevant.

---

## Meet the tools for today

- **Vyper** — the language we write the contract in. Looks like **Python**.
- **Remix IDE** — a code editor that runs entirely in the browser at
  **remix.ethereum.org**. It can write, **compile**, **deploy**, and **run** contracts.
- **Remix VM** — a fake blockchain built into Remix. Instant, free, zero setup — perfect
  for learning before we touch a real network this afternoon.

🎤 Stress: nothing to install this session. Everyone open a browser tab to
`remix.ethereum.org`. We use the built-in Remix VM now; MetaMask + a real testnet comes
after the break.

---

## Vyper in one slide (for Python people)

- Indentation-based, reads like Python.
- **Strong, explicit types**: `uint256`, `String[64]`, `bool`, `address`.
- Deliberately *limited* — no inheritance, no infinite loops, easy to audit.
- Two big surprises for beginners:
  1. **No decimals / no floats** — only whole numbers.
  2. Every change to stored data is a **transaction that costs gas**.

🎤 "Vyper trades power for safety on purpose. Fewer features = fewer ways to write a bug
that loses money." Foreshadow the no-floats point — it comes back tomorrow when we show
prices. Say it now so it's not a shock: "Remember there are no decimals here; hold that
thought."

---

## The contract we'll write: `inventory_catalog.vy`

```vyper
# pragma version ^0.4.0
# @license MIT

struct Item:
    name: String[64]
    sku: String[32]
    quantity: uint256
    price: uint256

item_count: public(uint256)
items: public(HashMap[uint256, Item])
```

🎤 Walk it top to bottom slowly:
- `# pragma version` = which Vyper version this expects (like `python_requires`).
- `struct Item` = a record: the shape of one inventory item. Compare to a Python
  `@dataclass` or a dict with fixed keys.
- `String[64]` = text with a **max length** — on a blockchain you must bound sizes.
- `item_count` = how many items exist; ids run `0,1,2,…`.
- `items` = a **HashMap** (like a Python dict) mapping `id -> Item`.
- **`public(...)`** is the magic word: it auto-creates a free read function so apps (and
  Etherscan, and our website tomorrow) can look the value up. Circle it on screen.

---

## The write functions

```vyper
@external
def add_item(name: String[64], sku: String[32],
             quantity: uint256, price: uint256) -> uint256:
    item_id: uint256 = self.item_count
    self.items[item_id] = Item(name=name, sku=sku,
                               quantity=quantity, price=price)
    self.item_count = item_id + 1
    log ItemAdded(id=item_id, name=name, sku=sku,
                  quantity=quantity, price=price)
    return item_id
```

🎤 Decode each idea:
- `@external` = "callable from the outside world" (users, other contracts, our website).
- `self.` = the contract's *stored* memory (survives between calls) — like `self` on a
  Python object, but permanent and on-chain.
- We grab the next id, save the item, bump the counter, then **`log`** an event.
- **Event** = a cheap, permanent "receipt" the blockchain emits. Apps can subscribe to
  these. We'll see them on Etherscan this afternoon.
- Returning `item_id` is a nicety.

---

## The update function (and our first rule)

```vyper
@external
def update_item(item_id: uint256, quantity: uint256, price: uint256):
    assert item_id < self.item_count, "Item does not exist"
    self.items[item_id].quantity = quantity
    self.items[item_id].price = price
    log ItemUpdated(id=item_id, quantity=quantity, price=price)
```

- `assert … , "message"` = a guard. If it fails, the whole transaction is **reverted**
  (undone) and nobody's gas is wasted on a bad change.

🎤 This is the "contracts enforce rules" moment. You literally cannot update item #99 if it
doesn't exist — the code refuses. Contrast with a normal app where a bug might let that
through. Mention: reverts are your friend; they protect the data.

---

## One design choice: anyone can write

- We did **not** add an owner/permission check.
- Any wallet can `add_item` or `update_item`.
- That's fine for a **demo**; a real system would restrict who can write.

🎤 Be explicit that this is intentional and simplified — you don't want a student later
thinking "is that safe?" Answer it up front: "For a real aid/inventory system you'd add an
`owner` and check `msg.sender`. We skip it so the workshop stays simple." Plants a seed for
"here's how you'd harden it."

---

## 🖥️ DEMO 1 — Write & compile in Remix (do it live)

1. Open **remix.ethereum.org**.
2. **Plugin Manager** (bottom-left plug icon) → search **Vyper** → **Activate**.
3. New file → `inventory_catalog.vy` → paste the contract.
4. Open the **Vyper** panel → **Compile**.
5. Green check = success. Show a deliberate typo → red error → fix it.

⚠️ If the Vyper plugin pins an older compiler (0.3.x), the `log`/struct syntax differs.
Have the 0.3.x fallback (in `DEPLOY.md`) ready, or pre-test the room's Remix that morning.

🎤 Narrate every click; people are following along. Pause after "Activate" to let stragglers
catch up. The intentional-typo moment teaches them to read compiler errors without fear.

---

## 🖥️ DEMO 2 — Deploy to the Remix VM & click the functions

1. Left panel → **Deploy & Run Transactions**.
2. **Environment** → **Remix VM (Cancun)** — a blockchain *inside the browser*. No wallet,
   no cost.
3. Click **Deploy**. The contract appears under **Deployed Contracts**.
4. Expand it. Try:
   - `add_item` → `"Widget","SKU-001",10,500` → **transact**.
   - `item_count` → returns `1`.
   - `items` → `0` → returns your item.

🎤 Point out the **colors**: orange buttons = writes (change data), blue = free reads. This
orange/blue distinction is the single most useful thing for them to internalize. "Orange
costs, blue is free" — say it twice.

✅ **Checkpoint:** everyone has deployed to the Remix VM and read back an item they added.
Walk the room. Nobody moves on until their `items(0)` shows their data.

---

## What just happened (recap of Session 1)

- You wrote a real smart contract in **Vyper**.
- **Remix** compiled it to code the **EVM** can run.
- You deployed it to a **simulated blockchain** and stored + read data.
- You saw **writes cost gas / reads are free**, and **rules (asserts) protect the data**.

🎤 Big confidence beat: "You are now a smart-contract developer — the rest is doing this on
a *real* network and putting a web page in front of it." Take questions. Then break.

---

## ☕ Break — back at 3:15

🎤 Tell them what's next in one line: "After the break we move from the pretend blockchain to
a **real public test network**, using a **wallet**. This is the one thing we install."

---

# DAY 1 · SESSION 2
## Deploy to Sepolia via MetaMask · Find & call your contract on Etherscan
### 3:15 – 4:30 PM

🎤 Reframe: "Same contract, real network this time. Three new characters: a **wallet**
(MetaMask), a **test network** (Sepolia), and a **block explorer** (Etherscan)."

---

## Why we need a wallet now

- The Remix VM was pretend — no identity, no cost.
- A **real** blockchain needs to know **who** is sending each transaction and needs them to
  **pay gas**.
- A **wallet** (MetaMask) provides both: your **account** + it **signs** transactions.
- Think of it as **"login + digital signature"** for the blockchain.

🎤 This is the *one* install of the whole workshop. Everything else stayed in the browser.
Say why it can't be avoided: signing needs a private key, and the wallet guards that key.

---

## Meet the three new tools

- **MetaMask** — browser extension; holds your account, pops up to confirm every write.
- **Sepolia** — a full *practice* copy of Ethereum. Its coin **SepoliaETH** is **worthless
  test money** — you can't lose anything real.
- **Etherscan (sepolia.etherscan.io)** — a search engine for the blockchain: look up any
  address or transaction and see everything about it.

🎤 Reassure loudly: **test money, zero financial risk**, as long as we stay on Sepolia. The
only way to touch real money is to switch to "Ethereum Mainnet" — we won't.

---

## ⚠️ The one safety rule

> ## Stay on **Sepolia**. Never "Ethereum Mainnet."

- Check MetaMask's **network dropdown** before every action.
- Says "Sepolia"? You're safe. Test coins only.
- Also: a wallet's **12-word Secret Recovery Phrase** is its master key — never share it,
  never type it into a website. (Use a throwaway wallet today anyway.)

🎤 Say this slowly; it's the only thing that could go wrong money-wise. Put it on a slide by
itself on purpose. For a class, recommend everyone make a fresh throwaway wallet.

---

## 🖥️ DEMO 3 — Install MetaMask & switch to Sepolia

1. **metamask.io/download** → add the extension (official site only). Pin it.
2. **Create a new wallet** → set a password → **save the 12-word phrase** on paper.
3. Click the **network dropdown** (top-left) → enable **Show test networks** → pick
   **Sepolia**.
4. Balance shows **0 SepoliaETH** — we fix that next.

⚠️ On locked-down machines that can't add extensions: use the **MetaMask mobile app**
instead. Have that fallback ready.

🎤 Give the room a few minutes; this is the slowest step. Walk around. Common snags: extension
not pinned (puzzle icon → pin), test networks hidden (Settings → Advanced).

---

## 🖥️ DEMO 4 — Get free test ETH from a faucet

- A **faucet** = a website that sends free test coins.
1. Copy your **account address** from MetaMask (click the name to copy — looks like
   `0x9a3f…c21b`; it's public, safe to share).
2. Paste it into a Sepolia faucet:
   - Google Cloud Web3 faucet · Alchemy Sepolia faucet · sepoliafaucet.com
3. Wait ~15–60s → MetaMask (on Sepolia) shows a fraction of an ETH. Plenty.

⚠️ Faucets rate-limit, use captchas, or run dry. **Have everyone's wallets pre-funded, or do
this the day before**, so a dry faucet doesn't stall the class. Keep 2–3 faucet links handy.

🎤 Explain the address is public (like an email) vs. the recovery phrase (like the password) —
this distinction confuses beginners constantly.

---

## 🖥️ DEMO 5 — Deploy the SAME contract to Sepolia

1. Back in **Remix** → **Deploy & Run**.
2. **Environment** → **Injected Provider - MetaMask** (approve the connect popup).
   - Remix now shows your account and network **11155111** (that's Sepolia's id).
3. Contract dropdown → **inventory_catalog** → **Deploy**.
4. **MetaMask pops up** → review → **Confirm** (this spends a little gas).
5. Wait for it to mine → it appears under **Deployed Contracts**.
6. **Copy the deployed address** (copy icon) — save it; we need it now and tomorrow.

🎤 The mental shift to land: **the only thing that changed from this morning is the
Environment dropdown** — Remix VM → Injected Provider. Same code, same buttons; now it's a
real, public, permanent deployment. That's a powerful "oh, that's it?" moment.

✅ **Checkpoint:** everyone has a deployed contract address on Sepolia. Collect them / have
students paste into the chat so you can spot failures.

---

## Reads vs. writes on a real network

- **Write** (`add_item`, `update_item`) → MetaMask popup → costs gas → takes seconds to
  **mine** (get included in a block).
- **Read** (`item_count`, `items`) → instant, free, no popup.
- Every write gets a **transaction hash** — a unique receipt id (`0x…`).

🎤 Do a live `add_item` on Sepolia so they see the MetaMask popup and the ~10-second wait
that the Remix VM didn't have. Copy the transaction hash — you'll paste it into Etherscan on
the next slide. This is the natural bridge to Etherscan.

---

## What is Etherscan?

- A **block explorer**: a searchable window into everything on the blockchain.
- Paste an **address** → see its balance, code, and every transaction.
- Paste a **transaction hash** → see its status (**Success**/fail), who sent it, gas used.
- Contracts get a **Read Contract** / **Write Contract** tab — you can call functions right
  in the browser, no Remix needed.

🎤 Frame it as "Google for the blockchain." This is where the *permanence and transparency*
from this morning becomes tangible — anyone in the world can inspect what you just did.

---

## 🖥️ DEMO 6 — Find & call your contract on Etherscan

1. Go to **sepolia.etherscan.io**, paste your **transaction hash** → show **Success**,
   the block, gas used.
2. Now paste your **contract address** → the contract's page.
3. **Transactions** tab → your `add_item` is listed.
4. **Events / Logs** → your `ItemAdded` event (remember `log` from this morning!).
5. Open **Read Contract** → call `item_count` → `1`; call `items` with `0` → your data.
6. (Optional) **Write Contract** → **Connect to Web3** (MetaMask) → `add_item` → confirm.

🎤 Tie the threads together: the **event** they saw in code → the **log** on Etherscan; the
**public getter** from `public(...)` → the **Read Contract** tab. "Everything you wrote in
Vyper shows up here, publicly." Close the loop on the whole day.

✅ **Checkpoint:** each student can point to their own item on Etherscan.

---

## Day 1 wrap-up

- Wrote a Vyper contract → compiled in **Remix**.
- Deployed it for real to **Sepolia** using **MetaMask** (one wallet, test money).
- Verified and called it on **Etherscan** — public, permanent, transparent.
- **Keep your contract address** — tomorrow the website will point at it.

🎤 Homework/keep-safe: everyone saves (a) their contract address, (b) their MetaMask wallet
still funded. Preview Day 2: "Tomorrow we put a friendly web page in front of this — that's
what makes it a real dApp." Answer questions; dismiss.

---

# DAY 2
## How a dApp talks to the contract · Codespaces · connect / read / write
### 9:00 – 10:45 AM

🎤 Recap in 30 seconds: "Yesterday = the backend (a contract on Sepolia). Today = the
frontend, and the plumbing that connects a web page to that contract." Quick hands-up: "Who
still has their contract address? Their wallet funded?" Fix stragglers now.

---

## Where we are in the picture

- **Backend** = your `inventory_catalog` contract on Sepolia (done yesterday).
- **Frontend** = a web page (React) users actually click.
- Today we build the **bridge** between them.
- That bridge is the definition of a **dApp**: web UI + smart-contract backend.

🎤 Reassure the non-programmers: "You won't write React from scratch — it's already built.
Our job is to *understand* how it talks to the chain and wire in your address."

---

## The stack: how a click becomes an on-chain change

```
  You click "Add item"
        │
        ▼
  ┌───────────────┐   1. Frontend (React + wagmi) builds the request
  │   FRONTEND    │      "call add_item('Rice', 'SKU-9', 100, 2550)"
  └──────┬────────┘
         ▼
  ┌───────────────┐   2. Wallet (MetaMask) signs it with your key,
  │    WALLET      │      asks you to confirm, pays gas
  └──────┬────────┘
         ▼
  ┌───────────────┐   3. RPC node — your on-ramp to the network;
  │   RPC NODE     │      it relays your signed transaction
  └──────┬────────┘
         ▼
  ┌───────────────┐   4. EVM runs add_item inside the contract;
  │  EVM CONTRACT  │      the new item is stored on-chain
  └───────────────┘
```

🎤 This is *the* core slide of Day 2. Walk each arrow slowly:
- **Frontend** knows *what* to call but can't sign or reach the chain by itself.
- **Wallet** is the only thing holding your key; it signs and asks permission. Nothing moves
  without your click.
- **RPC node** = the doorway to the blockchain. Analogy: the frontend speaks, but needs a
  "phone line" (RPC) to actually reach the network. MetaMask brings its own.
- **EVM** = the computer that actually runs your `add_item` and saves the data.
Repeat the analogy: frontend = the form, wallet = your signature/PIN, RPC = the phone line,
EVM = the machine at the other end.

---

## Reads take a shortcut

```
  Reading item_count / items:
  FRONTEND ──▶ RPC NODE ──▶ EVM (just looks up stored data)
     (no wallet, no signature, no gas, instant)
```

- Writes need the **wallet** (signature + gas).
- Reads skip the wallet entirely — just ask an RPC node to look something up.

🎤 Callback to yesterday's orange/blue buttons: same idea. Blue reads don't need MetaMask;
orange writes do. This is *why* the app can show the item list before you even connect a
wallet, but needs MetaMask the moment you add something.

---

## What is an RPC node? (keep it simple)

- The blockchain is thousands of computers. You can't call all of them.
- An **RPC node** is one computer that exposes a standard API — you send it your request, it
  talks to the network for you.
- MetaMask has a built-in RPC for Sepolia, so **you don't configure anything today**.
- Real apps often use a paid RPC provider (Infura, Alchemy) for reliability.

🎤 Don't rabbit-hole. One line: "RPC = the address of a computer that will talk to the
blockchain on your behalf." That's enough for today. Note our app uses a free public RPC.

---

## What is an ABI? — the contract's menu

- **ABI** = *Application Binary Interface*.
- It's a **JSON list of the contract's functions**: names, inputs, outputs, types.
- Think of it as a **restaurant menu**: it tells the frontend *what it can order* and *how
  to phrase the order* — but not how the kitchen cooks it.
- Without the ABI, the frontend sees only an address and raw bytes — it wouldn't know
  `add_item` exists or that it takes `(string, string, uint256, uint256)`.

🎤 The menu analogy is the keeper. **Address = the restaurant's location; ABI = its menu.**
You need both to place an order. Remix generated this ABI yesterday when you compiled.

---

## Address + ABI = everything the frontend needs

```
  Contract ADDRESS  →  WHERE the contract lives on Sepolia   (like a phone number)
  Contract ABI      →  WHAT functions it has & how to call   (like the phone's menu)
```

- Both come straight from **Remix** (compile → ABI; deploy → address).
- In our project they live in one file: **`frontend/src/contract.ts`**.

🎤 This is the exact hinge between Day 1 and Day 2. "Remember the address you saved
yesterday? This is where it goes." Show `contract.ts` on screen — the `INVENTORY_ADDRESS`
placeholder and the `INVENTORY_ABI` array. Say: the ABI here already matches our contract,
so they only paste the **address**.

---

## A peek at the ABI (don't panic)

```json
{
  "type": "function",
  "name": "add_item",
  "stateMutability": "nonpayable",
  "inputs": [
    { "name": "name", "type": "string" },
    { "name": "sku",  "type": "string" },
    { "name": "quantity", "type": "uint256" },
    { "name": "price",    "type": "uint256" }
  ],
  "outputs": [{ "name": "", "type": "uint256" }]
}
```

- One entry per function. This says: *"there's an `add_item` that takes 4 inputs and returns
  a number."*
- `nonpayable` = a write that doesn't accept ETH. `view` (on reads) = free lookup.

🎤 Reassure: "Nobody writes this by hand — Remix generated it. You just need to recognize it:
it's the menu, in JSON." Map it back to the Vyper `def add_item(...)` they wrote yesterday —
same names, same types. That 1:1 correspondence is the "aha."

---

## The tools that make this easy: wagmi + viem

- **React** — builds the UI from components.
- **wagmi** — ready-made React "hooks" for Ethereum: connect wallet, read a contract, send a
  transaction — a few lines each.
- **viem** — the lower-level library wagmi uses to encode calls (you rarely touch it directly).
- Together they hide the ugly parts; you say *"call `add_item` with these args"* and they
  handle the encoding + the wallet handshake.

🎤 Keep it high-level. "wagmi is a toolbox so we don't hand-code the frontend↔chain plumbing."
Name-drop only so the words aren't scary when they see them in the code.

---

## Why GitHub Codespaces?

- The frontend needs Node.js + npm to run — but we said **no installs**.
- **Codespaces** = a full dev environment (VS Code + Linux + Node) that runs **in the
  cloud**, in your browser.
- You edit and run the app on a cloud machine; it forwards the running page back to your
  browser.
- Free personal-account allowance is plenty for a workshop.

🎤 The key idea to pre-empt confusion: **the app runs in the cloud, but MetaMask lives in
your own browser.** We'll come back to this — it's the #1 gotcha.

---

## 🖥️ DEMO 7 — Create a Codespace from the template repo

1. Open the **template repo** on GitHub (share the link / have them use "Use this template"
   or fork).
2. Green **Code** button → **Codespaces** tab → **Create codespace on main**.
3. Wait ~1 min → a VS Code editor opens in the browser with the project + a terminal.

🎤 Have the repo link on the slide and in the chat. If GitHub accounts are a hurdle, make
sure everyone signed up *before* today. This is a good spot to let the Codespace build while
you re-explain the stack diagram — it buys a minute.

---

## 🖥️ DEMO 8 — Wire in your contract, then run it

1. In the Codespace, open **`frontend/src/contract.ts`**.
2. Replace the placeholder with **your contract address from yesterday**:
   ```ts
   export const INVENTORY_ADDRESS = "0xYourAddressHere" as const;
   ```
3. In the terminal:
   ```bash
   cd frontend
   npm install      # first time only, ~1 min
   npm run dev
   ```
4. Popup: *"port 5173 is available"* → **Open in Browser** (opens in *your* browser).

⚠️ **The gotcha:** they must open the app via the **forwarded port link**, not by typing
`localhost` — because MetaMask is in their real browser, not the cloud machine. Reads work
either way; **signing only works through the forwarded link.**

🎤 If someone's app shows an empty list and errors on add: 9 times out of 10 it's (a) they
forgot to paste the address, (b) MetaMask isn't on Sepolia, or (c) out of test ETH. Put
those three on the slide as "if it's broken, check these."

---

## The connect-wallet button

- The app starts **disconnected** — it can *read* but not *write*.
- Clicking **Connect** uses wagmi's **injected connector** to link MetaMask to the page.
- MetaMask pops up → you approve → the app now knows your account.
- The app checks your network and warns if you're **not on Sepolia**.

```
  [ Connect MetaMask ] ──▶ MetaMask popup ──▶ approve ──▶ app shows your address
```

🎤 Do it live. Point out the account chip appearing and the "wrong network" warning if you
deliberately switch MetaMask to Mainnet — then switch back. Reinforce: connecting ≠ spending;
it's just granting the page permission to see your address and ask for signatures.

---

## Reading from the contract

- The app calls the contract's **read** functions via wagmi's `useReadContract`:
  - `item_count` → how many items.
  - `items(id)` → the details of each item.
- **No wallet, no gas, instant.** This is why the item list shows even before you connect.
- Under the hood: FRONTEND → RPC → EVM (the shortcut path from earlier).

🎤 Refresh the page while disconnected to prove reads need no wallet. Tie it back to the
`public(...)` keyword: "Yesterday `public` auto-made these read functions — this is the app
using them." Continuity across both days pays off here.

---

## Writing to the contract

- **Add item** / **Update item** call `useWriteContract` → `add_item` / `update_item`.
- Flow: fill the form → click → **MetaMask popup** → confirm → wait to mine → list refreshes.
- This is the full **stack** in action: frontend → wallet → RPC → EVM.
- Every write is a real Sepolia transaction (costs a bit of test gas).

🎤 Do a live **Add item**. Narrate the button text changing: "Confirm in wallet… → Adding… →
done." Then show the new row appear. Optionally open Etherscan and show the same transaction
landing — connects Day 2 back to Day 1's explorer.

---

## The "floats in a dApp" moment (price)

- You type **₱25.50** in the form.
- The contract can't store decimals (no floats!) — so the **frontend** multiplies by 100 and
  stores **2550** (whole cents).
- To display, it divides by 100 → **₱25.50**.
- Each row shows both: **₱25.50** and *(2550 cents on-chain)*.

🎤 Payoff of the seed you planted Day 1 morning. **The "float" is handled in the UI, never
on-chain.** This scaled-integer trick is exactly how real banks/fintech store money too —
avoids rounding errors. Great, memorable closing concept. Show the live hint text in the form
that displays the cents conversion as you type.

---

## Full loop recap: what makes it a dApp

```
  React UI  ──build call──▶  MetaMask  ──sign+pay──▶  RPC  ──▶  EVM contract (Sepolia)
     ▲                                                               │
     └──────────────── reads (free, no wallet) ◀────── RPC ◀─────────┘
```

- **Frontend** = what users click.
- **Wallet** = identity + signature + gas.
- **RPC** = the on-ramp to the network.
- **Contract (EVM)** = the backend, on a public blockchain.
- That combination — web app + smart-contract backend — **is a dApp.**

🎤 Land the plane: "Two days ago 'dApp' was a buzzword; now you've *built* one end to end."
Recap the whole journey: wrote Vyper → deployed to Sepolia → inspected on Etherscan → put a
React/wagmi UI in front → clicked to read and write real on-chain data.

---

## What we intentionally kept simple

- **Anyone can write** — a real app adds owner/permission checks.
- **No delete** — items can be updated, not removed.
- **Public RPC** — real apps use their own provider key.
- **Money as cents** — enough to show the no-floats pattern.

🎤 Frame these as *"your next steps,"* not shortcomings. Each is a natural extension exercise:
add an owner check, add a `remove_item`, format currency, etc. Sends them off with ideas.

---

## Glossary (leave this up during Q&A)

| Term | Plain meaning |
|------|---------------|
| **Blockchain** | Shared, tamper-resistant database |
| **Smart contract** | A program stored & run on the blockchain |
| **EVM** | The "computer" that runs contracts |
| **Vyper** | Python-like language for writing contracts |
| **Gas** | Fee a *write* costs; reads are free |
| **Testnet / Sepolia** | Practice blockchain with worthless coins |
| **Faucet** | Site that gives free test coins |
| **Wallet / MetaMask** | Holds your account, signs transactions |
| **RPC node** | Your on-ramp/API into the network |
| **ABI** | JSON "menu" of a contract's functions |
| **Address** | Where a contract/account lives (`0x…`) |
| **Transaction (tx)** | A write that changes on-chain state |
| **Event / log** | A permanent receipt a contract emits |
| **dApp** | Web app with a smart-contract backend |

🎤 Consider printing this as a handout. Point back to it whenever a question uses a term.

---

## Thank you! · Q&A

- You built a real dApp: **Vyper → Remix → Sepolia → MetaMask → Etherscan → React/wagmi**.
- Everything you need to keep going is in the **project guides** (`guides/` folder).
- Your contract is still live on Sepolia — go break it, extend it, redeploy it.

🎤 Final encouragement: the concepts transfer directly to real Ethereum — the only real
difference is you'd use real ETH and a mainnet. Invite them to try the extension exercises.
Open the floor.
