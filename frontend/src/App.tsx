import { useState, type FormEvent } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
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
          connectors.map((c) => (
            <button
              key={c.uid}
              className="btn btn--accent"
              onClick={() => connect({ connector: c })}
              disabled={connecting}
            >
              Connect {c.name}
            </button>
          ))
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
    functionName: "item_count",
  });

  return (
    <div className="stat-grid">
      <div className="stat-card">
        <div className="stat-card__icon">📦</div>
        <div>
          <div className="stat-card__label">Total Items</div>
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
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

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
      {isSuccess && <div className="notice notice--ok">✅ Item added — it will appear below.</div>}
      {error && (
        <div className="notice notice--err">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </div>
      )}
    </form>
  );
}

function ItemList() {
  const { data: count } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "item_count",
  });

  const total = count ? Number(count) : 0;

  return (
    <div className="card">
      <h2 className="card__title">Items ({total})</h2>
      {total === 0 && <p className="muted">No items yet. Add your first one above.</p>}
      {Array.from({ length: total }, (_, id) => (
        <ItemRow key={id} id={id} />
      ))}
    </div>
  );
}

function ItemRow({ id }: { id: number }) {
  const { data, refetch } = useReadContract({
    address: INVENTORY_ADDRESS,
    abi: INVENTORY_ABI,
    functionName: "items",
    args: [BigInt(id)],
  });

  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Refresh this row once an update confirms.
  if (isSuccess) refetch();

  if (!data) return null;
  const item = data as { name: string; sku: string; quantity: bigint; price: bigint };

  function handleUpdate(e: FormEvent) {
    e.preventDefault();
    writeContract({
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

  return (
    <div className="item">
      <div className="item__head">
        <span className="item__id">#{id}</span>
        <span className="item__name">{item.name}</span>
        <span className="item__sku">SKU: {item.sku}</span>
      </div>
      <div className="item__meta">
        Qty: <b>{item.quantity.toString()}</b> · Price: <b>{formatPrice(item.price)}</b>{" "}
        <span className="muted">({item.price.toString()} cents on-chain)</span>
      </div>
      <form className="item__form" onSubmit={handleUpdate}>
        <input type="number" min="0" placeholder={`Qty (${item.quantity})`} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        <input type="number" min="0" step="0.01" placeholder={`₱ (${formatPrice(item.price)})`} value={price} onChange={(e) => setPrice(e.target.value)} />
        <button className="btn btn--sm btn--accent" type="submit" disabled={isPending || confirming}>
          {isPending ? "Confirm…" : confirming ? "Updating…" : "Update"}
        </button>
      </form>
    </div>
  );
}
