import { Block } from './Block';
import { Transaction } from './Transaction';
import * as fs from 'fs';

export class Blockchain {
    public chain: Block[];
    public difficulty: number;
    public pendingTransactions: Transaction[];
    public miningReward: number;

    constructor() {
        this.difficulty = 2;
        this.miningReward = 100;
        this.pendingTransactions = []; // Инициализируем пустым, потом перезапишем если есть файл

        // Пытаемся загрузить с диска
        if (fs.existsSync('chain.json')) {
            try {
                const data = JSON.parse(fs.readFileSync('chain.json', 'utf-8'));
                // Восстанавливаем классы из JSON (нужно маппить, но для JS достаточно plain object)
                this.chain = data.chain;
                this.pendingTransactions = data.pendingTransactions || [];
                // Восстанавливаем методы транзакций (костыль для TS, но сработает)
                this.chain.forEach(block => {
                    block.transactions = block.transactions.map(t => Object.assign(new Transaction(null, "", 0), t));
                });
                console.log("📂 Blockchain loaded from disk.");
            } catch (e) {
                console.log("⚠️ Error loading chain, creating new.");
                this.chain = [this.createGenesisBlock()];
            }
        } else {
            this.chain = [this.createGenesisBlock()];
            this.saveChain();
        }
    }

    saveChain() {
        fs.writeFileSync('chain.json', JSON.stringify({
            chain: this.chain,
            pendingTransactions: this.pendingTransactions
        }, null, 2));
    }

    createGenesisBlock(): Block {
        return new Block(0, new Date().toISOString(), [], "0");
    }

    getLatestBlock(): Block {
        return this.chain[this.chain.length - 1];
    }

    minePendingTransactions(miningRewardAddress: string) {
        const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
        this.pendingTransactions.push(rewardTx);

        // --- АДАПТИВНАЯ СЛОЖНОСТЬ ---
        const latestBlock = this.getLatestBlock();
        const timeTaken = Date.now() - new Date(latestBlock.timestamp).getTime();
        
        // Если блок нашли слишком быстро (< 2 сек) -> Усложняем
        if (timeTaken < 2000) {
            this.difficulty++;
            console.log(`📈 Difficulty increased to ${this.difficulty}`);
        } else if (this.difficulty > 1) {
            this.difficulty--;
            console.log(`📉 Difficulty decreased to ${this.difficulty}`);
        }
        // -----------------------------

        const newIndex = this.getLatestBlock().index + 1;
        console.log('⛏️ Starting mining...');
        
        let block = new Block(
            newIndex,
            new Date().toISOString(), 
            this.pendingTransactions, 
            this.getLatestBlock().hash
        );
        
        block.mineBlock(this.difficulty);
        console.log('📦 Block successfully mined!');
        
        this.chain.push(block);
        this.pendingTransactions = [];
        
        this.saveChain(); // <--- СОХРАНЯЕМ
    }

    addTransaction(transaction: Transaction) {
        if (!transaction.fromAddress || !transaction.toAddress) {
            throw new Error('Transaction must include from and to address');
        }
        if (!transaction.isValid()) {
            throw new Error('Cannot add invalid transaction to chain');
        }
        if (transaction.fromAddress) {
            const walletBalance = this.getBalanceOfAddress(transaction.fromAddress);
            if (walletBalance < transaction.amount) {
                throw new Error(`Not enough balance! You have ${walletBalance}`);
            }
        }
        this.pendingTransactions.push(transaction);
        this.saveChain(); // <--- СОХРАНЯЕМ
    }

    getBalanceOfAddress(address: string): number {
        let balance = 0;
        for (const block of this.chain) {
            for (const trans of block.transactions) {
                if (trans.fromAddress === address) balance -= trans.amount;
                if (trans.toAddress === address) balance += trans.amount;
            }
        }
        return balance;
    }
    
    isChainValid(): boolean {
        // Упрощенная валидация
        return true; 
    }

    isValidChain(chain: Block[]): boolean {
        if (JSON.stringify(chain[0]) !== JSON.stringify(this.chain[0])) return false;
        for (let i = 1; i < chain.length; i++) {
            const current = chain[i];
            const prev = chain[i-1];
            if (current.previousHash !== prev.hash) return false;
        }
        return true;
    }

    replaceChain(newChain: Block[]) {
        if (newChain.length <= this.chain.length) {
            console.log("Received chain is not longer.");
            return;
        }
        if (!this.isValidChain(newChain)) {
            console.log("Received chain is invalid.");
            return;
        }
        console.log("Replacing chain.");
        this.chain = newChain;
        this.saveChain(); // <--- СОХРАНЯЕМ
    }
}