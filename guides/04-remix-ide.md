# 4. Remix IDE — compile & deploy the contract

**Remix** (https://remix.ethereum.org) is a free code editor that runs entirely in your
browser. It can write, compile, deploy, and interact with smart contracts — no install
needed. It's the easiest way to get a Vyper contract onto Sepolia.

## Layout (left-side icons, top to bottom)
- **File Explorer** — your files.
- **Search**.
- **Solidity/Vyper Compiler** — turns source code into deployable bytecode.
- **Deploy & Run Transactions** — deploy contracts and click their functions.
- **Plugin Manager** (bottom, plug icon) — add features like the Vyper compiler.

## Step 1 — Add the Vyper plugin
Vyper isn't enabled by default.
1. Click **Plugin Manager** (bottom-left).
2. Search **"Vyper"** → click **Activate**. A new **Vyper** icon appears on the left.

## Step 2 — Create the contract file
1. In **File Explorer**, click the new-file icon and name it `inventory_catalog.vy`.
2. Paste the contents of `../contracts/inventory_catalog.vy`.

## Step 3 — Compile
1. Open the **Vyper** plugin panel.
2. With `inventory_catalog.vy` open, click **Compile**.
3. Success = a green check and no red errors. (If you get a version error, see the
   compiler note in `../DEPLOY.md`.)

## Step 4 — Deploy to Sepolia
1. Make sure **MetaMask is on the Sepolia network** and has some test ETH (guides 1–2).
2. Open **Deploy & Run Transactions**.
3. **Environment** dropdown → choose **Injected Provider - MetaMask**. Approve the
   connection popup. Remix now shows your account + "Custom (11155111) network"
   (11155111 is Sepolia's ID).
4. In the **Contract** dropdown pick **inventory_catalog**.
5. Click the orange **Deploy** button → **Confirm** in the MetaMask popup (this spends a
   little gas).
6. After a few seconds it appears under **Deployed Contracts**.

## Step 5 — Grab the address & test it
1. Next to the deployed contract name, click the **copy** icon to copy its **address**
   (`0x…`). You'll paste this into the frontend later.
2. Expand the contract to see buttons for each function. Try it out:
   - **add_item**: type `"Widget", "SKU-001", 10, 500` → **transact** → confirm in MetaMask.
   - **item_count**: click it → returns `1`.
   - **items**: enter `0` → returns `Widget, SKU-001, 10, 500`.
   Orange buttons = writes (cost gas + confirmation). Blue buttons = free reads.

## Step 6 — (Only if you edited the contract) copy the ABI
1. Go to the **Vyper Compiler** panel.
2. Click the **ABI** copy button.
3. Paste it over `INVENTORY_ABI` in `../frontend/src/contract.ts`.
   (If you did *not* change the contract, the ABI already there is correct — skip this.)

➡️ Next: [05-github-codespaces.md](./05-github-codespaces.md)
