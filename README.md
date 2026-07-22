# Inventory Catalog dApp

A very simple on-chain inventory catalog:

- **Smart contract** — `contracts/inventory_catalog.vy` (Vyper). Each item has a
  `name`, `sku`, `quantity`, and `price`. Anyone connected can add or update items
  (no access control — this is a demo).
- **Frontend** — `frontend/` (React + Vite + wagmi + viem). Connects MetaMask,
  reads the catalog, and sends add/update transactions. Designed to run in
  **GitHub Codespaces**.

## Order of operations
The frontend needs a deployed contract address, so **deploy first, then run the UI**.

### 1. Deploy the contract
Follow **[DEPLOY.md](./DEPLOY.md)** — compile in Remix, deploy to **Sepolia** through
MetaMask, and copy the deployed **address** (and ABI, if you changed the contract) into
`frontend/src/contract.ts`.

### 2. Run the frontend (Codespaces or local)
```bash
cd frontend
npm install
npm run dev
```
- Vite starts with `--host`, so Codespaces auto-forwards the port — open the forwarded
  URL in your **local browser** (that's where MetaMask lives).
- Click **Connect**, make sure MetaMask is on **Sepolia**, then add and update items.

## Notes
- `price`/`quantity` are integers (the EVM has no floats). Treat `price` as a smallest
  unit (e.g. cents) and format it however you like in the UI.
- Every add/update is a real Sepolia transaction and costs (test) gas.

 
### 3. Create new ".env" file
- To setup the enviroment just run this command on the terminal
 
 
```bash
sudo cp .env.example .env
```
 
or simply create a new file inside `/frontend` name `.env`. Then inside the `.env` file paste the content of .env.example and upadate the value of `VITE_CONTRACT_ADDRESS`. Use the actual address of your deployed smart contract that can be found on the Remix IDE.
 
Your `.env` file should now look like this.
 
```bash
VITE_CONTRACT_ADDRESS=0xe48533D1a6b0D38Fcb6fb9079eb16DC098Df0310
```