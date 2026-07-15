# Deploy `inventory_catalog.vy` to Sepolia via Remix + MetaMask

## Prerequisites
- **MetaMask** installed in your browser.
- Some **Sepolia test ETH** — get it from a faucet (e.g. sepoliafaucet.com,
  Google Cloud Web3 faucet, or Alchemy's Sepolia faucet). You only need a little for gas.

## Steps
1. Open **https://remix.ethereum.org**.
2. In the File Explorer, create a new file `inventory_catalog.vy` and paste the contents of
   `contracts/inventory_catalog.vy`.
3. Enable the Vyper compiler:
   - Go to **Plugin Manager** (bottom-left icon) → search **"Vyper"** → **Activate**.
   - Open the **Vyper** plugin panel and click **Compile** on the open file.
   - Fix nothing if it compiles clean. (Compiler version note below if it errors.)
4. In MetaMask, switch the network to **Sepolia**.
5. In Remix, open **Deploy & Run Transactions** (left panel):
   - **Environment** → select **Injected Provider - MetaMask** (approve the connection).
   - Confirm the account shown matches your funded Sepolia account.
   - Make sure the **Contract** dropdown shows `inventory_catalog`.
   - Click **Deploy** and **confirm** the transaction in MetaMask.
6. When it confirms, the deployed contract appears under **Deployed Contracts**.
   - **Copy the contract address** (the copy icon next to the name).
   - View it on **https://sepolia.etherscan.io** to confirm.

## Sanity-check the contract (before wiring the UI)
In the Deployed Contracts panel:
- Call **add_item** with e.g. `("Widget", "SKU-001", 10, 500)` → confirm in MetaMask.
- Read **item_count** → should be `1`.
- Read **items** with `0` → should return `Widget, SKU-001, 10, 500`.

## Wire it into the frontend
1. Copy the deployed **address** into `frontend/src/contract.ts` → `INVENTORY_ADDRESS`.
2. If you edited the contract, also copy the **ABI** from Remix
   (Compile tab → **ABI** copy button) over `INVENTORY_ABI` in that file.

## Compiler version note
The contract targets **Vyper 0.4.x** (`# pragma version ^0.4.0`). If Remix's Vyper plugin
uses **0.3.x**, adjust the syntax:
- Struct init: `Item({name: name, sku: sku, quantity: quantity, price: price})`
  (colon form, not `Item(name=..., ...)`).
- Event logs: `log ItemAdded(item_id, name, sku, quantity, price)` (positional args).
- Constructor uses `@external`/`@payable` decorator style instead of `@deploy`
  (this contract has no constructor, so nothing to change there).
Prefer selecting a 0.4.x compiler in the Vyper plugin if available.
