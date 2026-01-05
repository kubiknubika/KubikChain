# ⛓️ KubikChain: TypeScript Blockchain Core

**A fully functional Proof-of-Work blockchain implementation built from scratch.**

> **Core Concepts:** SHA-256 Hashing, Elliptic Curve Cryptography (secp256k1), Mining (PoW), P2P Transaction Pool, and Persistent Storage.

![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Runtime-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Crypto](https://img.shields.io/badge/Crypto-SHA256%20%2B%20ECDSA-red?style=for-the-badge)

## 📸 Block Explorer

*(A web interface to visualize the chain state in real-time)*

*   **Mining:** Visual representation of Nonce discovery and Block creation.
*   **Wallet:** Integrated ECDSA key generator and transaction signing.
*   **Ledger:** Linked list of blocks with hash validation.
*   **Mempool:** Pending transactions waiting to be mined.

## ⚡ Architecture & Features

1.  **Block Structure:** `Index`, `Timestamp`, `Transactions[]`, `PrevHash`, `Hash`, `Nonce`.
2.  **Consensus (PoW):** Blocks are valid only if `hash` starts with `00...` (Difficulty target). Difficulty auto-adjusts based on mining speed.
3.  **Persistence:** The blockchain state is saved to `chain.json` on disk, surviving server restarts.
4.  **Wallet Security:** Uses `elliptic` library to generate Public/Private key pairs. Transactions are digitally signed and verified.
5.  **P2P Logic:** Implements `Longest Chain Rule` for conflict resolution between nodes.

## 🚀 How to Run

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Backend Node
```bash
npx ts-node src/server.ts
```
*The server runs on port 3000.*

### 3. Start Frontend Explorer
```bash
# Run a simple HTTP server in the public directory
python3 -m http.server 8080 --directory public
```

### 4. Interact
Open `http://localhost:8080` (or your Codespace URL) and connect to the Backend URL.
*   Generate a wallet.
*   Send coins to a friend's public key.
*   Mine the block to confirm the transaction.

---
**Developed by KubikNubika** 