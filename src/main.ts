import { Blockchain } from './core/Blockchain';
import { Transaction } from './core/Transaction';
import { ec } from 'elliptic';

const EC = new ec('secp256k1');

// 1. Твои ключи (Вставь свои из консоли!)
const myKey = EC.keyFromPrivate('a6fc8d328af735bcefe70e5ba3822ffd3e360b90b4fb05e1d9f975adc2484648');
const myWalletAddress = myKey.getPublic('hex');

// 2. Инициализация цепи
const kubikCoin = new Blockchain();

// 3. Создаем транзакцию (Отправляем 10 монет кому-то)
const tx1 = new Transaction(myWalletAddress, 'public_key_of_friend', 10);
tx1.signTransaction(myKey);
kubikCoin.addTransaction(tx1);

console.log('\n⛏️ Starting the miner...');
kubikCoin.minePendingTransactions(myWalletAddress); // Награда за майнинг пойдет мне же

console.log(`\n💰 Balance of MyWallet is ${kubikCoin.getBalanceOfAddress(myWalletAddress)}`);

// ВНИМАНИЕ: Баланс будет -10 (отправил) + 0 (награда).
// Почему 0 награда? Потому что награда зачисляется ТОЛЬКО В СЛЕДУЮЩЕМ БЛОКЕ.
// Нужно помайнить еще раз, чтобы получить награду за прошлый блок.

console.log('\n⛏️ Mining again (to get reward)...');
kubikCoin.minePendingTransactions(myWalletAddress);

console.log(`\n💰 Balance of MyWallet is ${kubikCoin.getBalanceOfAddress(myWalletAddress)}`);
// Теперь должно быть: -10 (отправил) + 100 (награда за 1 блок) = 90.