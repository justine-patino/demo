# 6. The frontend — React + wagmi + viem

The web app in `../frontend/` is what turns the raw contract into a usable **inventory
catalog UI**: a connect button, an add-item form, a list of items, and per-item update
forms.

## The tools it uses
- **React** — builds the user interface from components.
- **Vite** — the dev server / build tool (`npm run dev`).
- **wagmi** — React "hooks" that make talking to Ethereum easy (connect wallet, read a
  contract, send a transaction) without writing low-level code.
- **viem** — the underlying library wagmi uses to encode calls and talk to the chain.
- **MetaMask** — signs the transactions (via wagmi's "injected" connector).

## The files (in `../frontend/src/`)
| File | Role |
|------|------|
| `wagmi.ts` | Config: use the **Sepolia** chain + the **injected (MetaMask)** connector. |
| `contract.ts` | **You edit this** — the deployed `INVENTORY_ADDRESS` and the `INVENTORY_ABI`. |
| `main.tsx` | Wires up the wagmi + React Query providers around the app. |
| `App.tsx` | The actual UI: connect button, add form, item list, update forms. |

## The ONE thing you must edit
Open `../frontend/src/contract.ts` and replace the placeholder address with the address
Remix gave you when you deployed:
```ts
export const INVENTORY_ADDRESS = "0xYourDeployedAddressHere" as const;
```
Until you do this, the app loads but shows no items and writes will fail — it's pointing
at an empty placeholder address (`0x0000…0000`).

## How the app behaves
1. **Connect** — click *Connect MetaMask*; approve in the popup. If you're on the wrong
   network it warns you to switch to **Sepolia**.
2. **Add item** — fill Name / SKU / Quantity / Price → *Add item* → confirm in MetaMask.
   The button shows "Confirm in wallet… → Adding… → done", then the item appears in the
   list once the transaction is mined.
3. **View items** — the list reads `item_count` then each `items(id)`. Reads are free
   and refresh automatically.
4. **Update item** — each row has small Qty / Price boxes and an *Update* button →
   confirm in MetaMask → the row refreshes when it confirms.

## Remember about `price` — the "floats in a dApp" lesson
The EVM (and therefore Vyper) has **no decimals / no floating-point numbers**, so the
contract stores `price` as a whole integer. We treat that integer as **cents**:

- You type a normal amount in the form (e.g. **25.50**).
- The **UI** multiplies by 100 and sends **2550** to the contract (`toCents` in `App.tsx`).
- To display, the UI divides by 100 and formats it (`formatPrice` → **₱25.50**).

The key teaching point: the "float" is handled entirely in the **frontend**, never
on-chain. Each row even shows `(2550 cents on-chain)` next to `₱25.50` so the class can
see both sides. This scaled-integer trick is how real dApps (and even traditional finance
systems) represent money without floating-point rounding errors.

## Common hiccups
- **"Add item" does nothing / errors** → you didn't paste the real contract address, or
  MetaMask isn't on Sepolia, or you're out of test ETH.
- **No wallet popup** → make sure MetaMask is installed and you opened the app in the
  browser that has it (important in Codespaces — see guide 5).
- **Changed the contract but the app misbehaves** → recompile in Remix and copy the new
  ABI into `contract.ts`.

➡️ Finish with the big picture: [00-integration.md](./00-integration.md)
