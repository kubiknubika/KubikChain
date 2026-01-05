import SHA256 from 'crypto-js/sha256';
import { Transaction } from './Transaction';

export class Block {
    public index: number; // <--- ВЕРНУЛИ
    public timestamp: string;
    public transactions: Transaction[];
    public previousHash: string;
    public hash: string;
    public nonce: number;

    constructor(index: number, timestamp: string, transactions: Transaction[], previousHash: string = '') {
        this.index = index; // <--- ВЕРНУЛИ
        this.timestamp = timestamp;
        this.transactions = transactions;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    calculateHash(): string {
        return SHA256(
            this.index + // <--- ТЕПЕРЬ ВЛИЯЕТ НА ХЕШ
            this.previousHash + 
            this.timestamp + 
            JSON.stringify(this.transactions) + 
            this.nonce
        ).toString();
    }

    mineBlock(difficulty: number) {
        const target = Array(difficulty + 1).join("0");
        while (this.hash.substring(0, difficulty) !== target) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        console.log(`⛏️ Block mined: ${this.hash}`);
    }
    
    hasValidTransactions(): boolean {
        for (const tx of this.transactions) {
            if (!tx.isValid()) return false;
        }
        return true;
    }
}