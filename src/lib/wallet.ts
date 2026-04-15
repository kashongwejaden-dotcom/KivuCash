import { KeyPair, Transaction, generateKeyPair, signTransaction, verifyTransaction } from './crypto';

export interface WalletState {
  keyPair: KeyPair;
  balance: number;
  transactions: Transaction[];
  nonce: number;
}

export class Wallet {
  private state: WalletState;

  constructor(initialState?: WalletState) {
    if (initialState) {
      this.state = initialState;
    } else {
      this.state = {
        keyPair: generateKeyPair(),
        balance: 1000, // Initial "airdrop" for MVP demo
        transactions: [],
        nonce: 0,
      };
    }
  }

  getState(): WalletState {
    return { ...this.state };
  }

  getPublicKey(): string {
    return this.state.keyPair.publicKey;
  }

  getBalance(): number {
    return this.state.balance;
  }

  createPayment(receiverPublicKey: string, amount: number): Transaction {
    if (amount > this.state.balance) {
      throw new Error('Insufficient balance');
    }

    const txData = {
      sender: this.state.keyPair.publicKey,
      receiver: receiverPublicKey,
      amount,
      timestamp: Date.now(),
      nonce: this.state.nonce,
    };

    const signature = signTransaction(this.state.keyPair.secretKey, txData);
    const transaction: Transaction = { ...txData, signature };

    // Update local state (optimistic)
    this.state.balance -= amount;
    this.state.transactions.push(transaction);
    this.state.nonce += 1;

    return transaction;
  }

  receivePayment(transaction: Transaction): boolean {
    if (!verifyTransaction(transaction)) {
      console.error('Invalid signature');
      return false;
    }

    if (transaction.receiver !== this.state.keyPair.publicKey) {
      console.error('Transaction not intended for this wallet');
      return false;
    }

    // Check for duplicates
    const isDuplicate = this.state.transactions.some(
      (tx) => tx.signature === transaction.signature
    );
    if (isDuplicate) return true;

    this.state.balance += transaction.amount;
    this.state.transactions.push(transaction);
    return true;
  }
}
