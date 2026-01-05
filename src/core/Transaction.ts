import SHA256 from 'crypto-js/sha256';
import { ec } from 'elliptic';

const EC = new ec('secp256k1');

export class Transaction {
    constructor(
        public fromAddress: string | null, // null для награды майнеру (coinbase)
        public toAddress: string,
        public amount: number,
        public timestamp: number = Date.now(),
        public signature: string = ''
    ) {}

    // Считаем хеш транзакции (чтобы подписать его)
    calculateHash(): string {
        return SHA256(this.fromAddress + this.toAddress + this.amount + this.timestamp).toString();
    }

    // Подписываем транзакцию приватным ключом
    signTransaction(signingKey: ec.KeyPair) {
        if (signingKey.getPublic('hex') !== this.fromAddress) {
            throw new Error('You cannot sign transactions for other wallets!');
        }

        const hashTx = this.calculateHash();
        const sig = signingKey.sign(hashTx, 'base64');
        this.signature = sig.toDER('hex');
    }

    // Проверяем подпись (это делают майнеры)
    isValid(): boolean {
        // Награда майнеру (fromAddress === null) всегда валидна
        if (this.fromAddress === null) return true;

        if (!this.signature || this.signature.length === 0) {
            throw new Error('No signature in this transaction');
        }

        const publicKey = EC.keyFromPublic(this.fromAddress, 'hex');
        return publicKey.verify(this.calculateHash(), this.signature);
    }
}