import express from 'express';
import cors from 'cors';
import { Blockchain } from './core/Blockchain';
import { Transaction } from './core/Transaction';
import { ec } from 'elliptic';

const app = express();
app.use(cors());
app.use(express.json());

const kubikCoin = new Blockchain();
const EC = new ec('secp256k1');

// Мой кошелек (захардкожен для демо сервера)
const myKey = EC.keyFromPrivate('a6fc8d328af735bcefe70e5ba3822ffd3e360b90b4fb05e1d9f975adc2484648');
const myWalletAddress = myKey.getPublic('hex');

// P2P: Список соседних нод (URL)
const networkNodes: string[] = [];

// === API ===

// 1. Info
app.get('/state', (req, res) => {
    res.json({
        chain: kubikCoin.chain,
        mempool: kubikCoin.pendingTransactions,
        balance: kubikCoin.getBalanceOfAddress(myWalletAddress),
        nodes: networkNodes
    });
});

app.get('/chain', (req, res) => {
    res.json({ chain: kubikCoin.chain, length: kubikCoin.chain.length });
});

// 2. Transaction
app.post('/transaction', (req, res) => {
    try {
        const { to, amount } = req.body;
        const tx = new Transaction(myWalletAddress, to || 'random_address', Number(amount));
        tx.signTransaction(myKey);
        
        kubikCoin.addTransaction(tx);
        res.json({ message: "Transaction added to Mempool" });
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

// 3. Mining
app.post('/mine', (req, res) => {
    console.log("⛏️ Mining block...");
    kubikCoin.minePendingTransactions(myWalletAddress);
    res.json({ message: "Block mined successfully!", block: kubikCoin.getLatestBlock() });
});

// === P2P ENDPOINTS (НОВЫЕ) ===

// 4. Регистрация новой ноды в сети
app.post('/nodes/register', (req, res) => {
    const { nodeUrl } = req.body;
    if (networkNodes.indexOf(nodeUrl) === -1 && nodeUrl !== `http://localhost:3000`) {
        networkNodes.push(nodeUrl);
    }
    res.json({ message: "Node registered", totalNodes: networkNodes });
});

// 5. Консенсус (Спросить у соседей, у кого цепь длиннее)
app.get('/nodes/resolve', async (req, res) => {
    let newChain = null;
    let maxLength = kubikCoin.chain.length;

    for (const node of networkNodes) {
        try {
            // Фетчим цепь соседа
            const response = await fetch(`${node}/chain`);
            const data: any = await response.json();
            
            if (data.chain && data.chain.length > maxLength) {
                maxLength = data.chain.length;
                newChain = data.chain;
            }
        } catch (e) {
            console.log(`❌ Error connecting to node ${node}`);
        }
    }

    if (newChain) {
        kubikCoin.replaceChain(newChain);
        res.json({ message: "Chain replaced", chain: kubikCoin.chain });
    } else {
        res.json({ message: "Our chain is authoritative", chain: kubikCoin.chain });
    }
});

app.listen(3000, () => {
    console.log('🚀 Blockchain Node running on port 3000');
});