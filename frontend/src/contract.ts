// ---------------------------------------------------------------------------
// PASTE YOUR DEPLOYED CONTRACT ADDRESS HERE after deploying via Remix (Sepolia).
// It looks like 0x + 40 hex chars.
//
// ⚠️ The contract changed (added delete / `active` flag), so you must REDEPLOY
//    the new inventory_catalog.vy in Remix and paste the NEW address below.
//    The old address points at the previous contract (no delete) and won't match
//    this ABI.
// ---------------------------------------------------------------------------
export const INVENTORY_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;

// This ABI matches contracts/inventory_catalog.vy. If you change the contract,
// recompile in Remix and replace this array with the ABI from the Compile tab.
export const INVENTORY_ABI = [
  {
    stateMutability: "nonpayable",
    type: "function",
    name: "add_item",
    inputs: [
      { name: "name", type: "string" },
      { name: "sku", type: "string" },
      { name: "quantity", type: "uint256" },
      { name: "price", type: "uint256" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    stateMutability: "nonpayable",
    type: "function",
    name: "update_item",
    inputs: [
      { name: "item_id", type: "uint256" },
      { name: "quantity", type: "uint256" },
      { name: "price", type: "uint256" },
    ],
    outputs: [],
  },
  {
    stateMutability: "nonpayable",
    type: "function",
    name: "remove_item",
    inputs: [{ name: "item_id", type: "uint256" }],
    outputs: [],
  },
  {
    stateMutability: "view",
    type: "function",
    name: "get_item",
    inputs: [{ name: "item_id", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "name", type: "string" },
          { name: "sku", type: "string" },
          { name: "quantity", type: "uint256" },
          { name: "price", type: "uint256" },
          { name: "active", type: "bool" },
        ],
      },
    ],
  },
  {
    stateMutability: "view",
    type: "function",
    name: "item_count",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    stateMutability: "view",
    type: "function",
    name: "active_count",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    stateMutability: "view",
    type: "function",
    name: "items",
    inputs: [{ name: "arg0", type: "uint256" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "name", type: "string" },
          { name: "sku", type: "string" },
          { name: "quantity", type: "uint256" },
          { name: "price", type: "uint256" },
          { name: "active", type: "bool" },
        ],
      },
    ],
  },
  {
    anonymous: false,
    type: "event",
    name: "ItemAdded",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "name", type: "string", indexed: false },
      { name: "sku", type: "string", indexed: false },
      { name: "quantity", type: "uint256", indexed: false },
      { name: "price", type: "uint256", indexed: false },
    ],
  },
  {
    anonymous: false,
    type: "event",
    name: "ItemUpdated",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "quantity", type: "uint256", indexed: false },
      { name: "price", type: "uint256", indexed: false },
    ],
  },
  {
    anonymous: false,
    type: "event",
    name: "ItemRemoved",
    inputs: [{ name: "id", type: "uint256", indexed: true }],
  },
] as const;
