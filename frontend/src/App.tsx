import { useState, useEffect, type FormEvent } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { sepolia } from "wagmi/chains";
import { INVENTORY_ADDRESS, INVENTORY_ABI } from "./contract";

function short(addr?: string) {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";
}

// The contract stores price as a whole integer (the EVM has no floats / decimals).
// We treat that integer as *cents*, so the UI can show a normal decimal amount.
const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

/** 2550 (bigint cents) -> "₱25.50" */
function formatPrice(cents: bigint): string {
  return peso.format(Number(cents) / 100);
}

/** "25.50" (user input, in pesos) -> 2550n (cents) */
function toCents(amount: string): bigint {
  const value = Number(amount || "0");
  return BigInt(Math.round(value * 100));
}

export function App() {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending: connecting } = useConnect();
  const { disconnect } = useDisconnect();

  const wrongNetwork = isConnected && chainId !== sepolia.id;

  // Prefer the wallet-specific MetaMask connector (discovered via EIP-6963);
  // fall back to the generic injected connector if MetaMask isn't announced.
  const metamask =
    connectors.find((c) => c.id === "io.metamask" || c.name === "MetaMask") ?? connectors[0];

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand__logo">📦</div>
          <div>
            <div className="brand__title">Inventory Catalog</div>
            <div className="brand__subtitle">On-chain · Sepolia testnet</div>
          </div>
        </div>

        {isConnected ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="account-chip">
              <span className="account-chip__dot" />
              <code>{short(address)}</code>
            </div>
            <button className="btn btn--sm btn--ghost" onClick={() => disconnect()}>
              Disconnect
            </button>
          </div>
        ) : (
          metamask && (
            <button
              className="btn btn--accent"
              onClick={() => connect({ connector: metamask })}
              disabled={connecting}
            >
              Connect MetaMask
            </button>
          )
        )}
      </header>

      <main className="container">
        {!isConnected ? (
          <div className="card">
            <h2 className="card__title">Connect your wallet</h2>
            <p className="muted">
              Connect MetaMask (on the Sepolia network) to view and manage the inventory.
            </p>
          </div>
        ) : wrongNetwork ? (
          <div className="card">
            <div className="notice notice--warn">
              ⚠️ Wrong network — switch MetaMask to <b>Sepolia</b> to use this app.
            </div>
          </div>
        ) : (
          <>
            <Stats address={address} />
            <AddItemForm />
            <ItemList />
          </>
        )}
      </main>
    </>
  );
}

function Stats({ address }: { address?: string }) {
  const { data: count } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "active_count",
  });

  return (
    <div className="stat-grid">
      <div className="stat-card">
        <div className="stat-card__icon">📦</div>
        <div>
          <div className="stat-card__label">Active Items</div>
          <div className="stat-card__value">{count ? Number(count) : 0}</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon">🔗</div>
        <div>
          <div className="stat-card__label">Network</div>
          <div className="stat-card__value">Sepolia</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-card__icon">👤</div>
        <div>
          <div className="stat-card__label">Your Account</div>
          <div className="stat-card__value" style={{ fontSize: 15 }}>
            <code>{short(address)}</code>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddItemForm() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // When the add confirms, refresh all on-chain reads and clear the form.
  useEffect(() => {
    if (isSuccess) {
      qc.invalidateQueries();
      setName("");
      setSku("");
      setQuantity("");
      setPrice("");
    }
  }, [isSuccess, qc]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    writeContract({
      address: INVENTORY_ADDRESS,
      abi: INVENTORY_ABI,
      functionName: "add_item",
      args: [name, sku, BigInt(quantity || "0"), toCents(price)],
    });
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="card__title">Add item</h2>
      <div className="form-grid">
        <label className="field">
          Name
          <input placeholder="e.g. Rice sack" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          SKU
          <input placeholder="e.g. SKU-001" value={sku} onChange={(e) => setSku(e.target.value)} required />
        </label>
        <label className="field">
          Quantity
          <input type="number" min="0" placeholder="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
        </label>
        <label className="field">
          Price (₱)
          <input type="number" min="0" step="0.01" placeholder="e.g. 25.50" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </label>
      </div>
      <p className="hint">
        💡 You type ₱{price || "25.50"}, but the contract stores{" "}
        <b>{toCents(price || "25.50").toString()}</b> — whole cents. The EVM has no
        decimals, so the <i>UI</i> handles the "float", not the smart contract.
      </p>
      <button className="btn btn--primary" style={{ marginTop: 16 }} type="submit" disabled={isPending || confirming}>
        {isPending ? "Confirm in wallet…" : confirming ? "Adding…" : "Add item"}
      </button>
      {isSuccess && <div className="notice notice--ok">✅ Item added — it appears in the table below.</div>}
      {error && (
        <div className="notice notice--err">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </div>
      )}
    </form>
  );
}

function ItemList() {
  const { data: total } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "item_count",
  });
  const { data: active } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "active_count",
  });

  const everCreated = total ? Number(total) : 0;
  const activeCount = active ? Number(active) : 0;

  return (
    <div className="card">
      <h2 className="card__title">Items ({activeCount})</h2>
      {activeCount === 0 && <p className="muted">No active items. Add your first one above.</p>}
      {activeCount > 0 && (
        <div className="table-wrap">
          <table className="items-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item</th>
                <th>SKU</th>
                <th>Qty</th>
                <th>Price</th>
                <th className="col-actions">Update / Remove</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: everCreated }, (_, id) => (
                <ItemRow key={id} id={id} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ItemRow({ id }: { id: number }) {
  const qc = useQueryClient();
  const { data } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "items",
    args: [BigInt(id)],
  });

  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const { writeContract: writeUpdate, data: uHash, isPending: uPending } = useWriteContract();
  const { isLoading: uConfirming, isSuccess: uDone } = useWaitForTransactionReceipt({ hash: uHash });

  const { writeContract: writeDelete, data: dHash, isPending: dPending } = useWriteContract();
  const { isLoading: dConfirming, isSuccess: dDone } = useWaitForTransactionReceipt({ hash: dHash });

  // Refresh all reads once an update or removal confirms.
  useEffect(() => {
    if (uDone || dDone) qc.invalidateQueries();
  }, [uDone, dDone, qc]);

  if (!data) return null;
  const item = data as { name: string; sku: string; quantity: bigint; price: bigint; active: boolean };
  if (!item.active) return null; // soft-deleted items are hidden

  function handleUpdate() {
    writeUpdate({
      address: INVENTORY_ADDRESS,
      abi: INVENTORY_ABI,
      functionName: "update_item",
      args: [
        BigInt(id),
        BigInt(quantity || item.quantity.toString()),
        price ? toCents(price) : item.price,
      ],
    });
  }

  function handleDelete() {
    if (!window.confirm(`Remove item #${id} "${item.name}"? This can't be undone on-chain.`)) return;
    writeDelete({
      address: INVENTORY_ADDRESS,
      abi: INVENTORY_ABI,
      functionName: "remove_item",
      args: [BigInt(id)],
    });
  }

  const busy = uPending || uConfirming || dPending || dConfirming;

  return (
    <tr>
      <td>
        <span className="item__id">#{id}</span>
      </td>
      <td className="cell-name">{item.name}</td>
      <td className="muted">{item.sku}</td>
      <td>
        <b>{item.quantity.toString()}</b>
      </td>
      <td className="cell-price">
        <b>{formatPrice(item.price)}</b>
        <div className="cents">{item.price.toString()} cents on-chain</div>
      </td>
      <td className="col-actions">
        <div className="row-actions">
          <input
            type="number"
            min="0"
            placeholder={`Qty (${item.quantity})`}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder={`₱ (${formatPrice(item.price)})`}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <button className="btn btn--sm btn--accent" onClick={handleUpdate} disabled={busy}>
            {uPending ? "Confirm…" : uConfirming ? "Updating…" : "Update"}
          </button>
          <button className="btn btn--sm btn--danger" onClick={handleDelete} disabled={busy}>
            {dPending ? "Confirm…" : dConfirming ? "Removing…" : "Delete"}
          </button>
        </div>
      </td>
    </tr>
  );
}
