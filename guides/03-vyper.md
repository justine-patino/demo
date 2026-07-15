# 3. Vyper — the smart-contract language

**Vyper** is a programming language for writing Ethereum smart contracts. It looks a lot
like **Python** and is designed to be simple and easy to audit (it deliberately leaves
out complex features). The other common language is Solidity; we're using Vyper.

You don't need to install anything — **Remix compiles Vyper for you in the browser**
(next guide). This page just helps you *read* our contract.

## Our contract, explained
The full file is `../contracts/inventory_catalog.vy`. Here's what each part does:

```vyper
# pragma version ^0.4.0        # which Vyper version this code targets
# @license MIT

struct Item:                   # a custom record type = one inventory item
    name: String[64]           # text, max 64 chars
    sku: String[32]            # text, max 32 chars
    quantity: uint256          # a whole number (no negatives, no decimals)
    price: uint256             # also a whole number — see note below

item_count: public(uint256)    # how many items exist. `public` = readable by anyone
items: public(HashMap[uint256, Item])  # a lookup table: id -> Item
```

- **`public(...)`** auto-creates a free "getter" so apps can read the value. That's how
  the frontend reads `item_count` and `items(id)` without writing any extra code.
- **`HashMap[uint256, Item]`** is like a Python dict: key `0,1,2,…` maps to an `Item`.

```vyper
@external                       # callable from outside (by users / other contracts)
def add_item(name: String[64], sku: String[32], quantity: uint256, price: uint256) -> uint256:
    item_id: uint256 = self.item_count
    self.items[item_id] = Item(name=name, sku=sku, quantity=quantity, price=price)
    self.item_count = item_id + 1
    log ItemAdded(id=item_id, name=name, sku=sku, quantity=quantity, price=price)
    return item_id
```

- **`@external`** = anyone can call this. `@view` (on `get_item`) = read-only, costs no gas.
- **`self.`** refers to the contract's stored data (like `self` in Python classes).
- **`log ItemAdded(...)`** emits an *event* — a cheap on-chain record apps can subscribe to.
- **`assert item_id < self.item_count, "…"`** (in `update_item`) rejects bad input and
  refunds — like `raise` in Python.

## Two things beginners trip on
1. **No decimals / no floats.** The EVM only has whole numbers. So a price of ₱25.50 must
   be stored as an integer — e.g. **2550 cents**. The UI divides by 100 to display it.
2. **No access control here.** We deliberately let *anyone* add/update items (it's a demo).
   A real app would add an owner check.

## Version note (0.4.x vs 0.3.x)
Our code uses Vyper **0.4.x** syntax. If Remix's compiler is on **0.3.x**, small things
differ (struct init uses `Item({name: ..., ...})`, events use positional args). See the
"Compiler version note" in `../DEPLOY.md`.

➡️ Next: [04-remix-ide.md](./04-remix-ide.md)
