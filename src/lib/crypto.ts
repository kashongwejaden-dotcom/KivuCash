import nacl from 'tweetnacl';
import { Buffer } from 'buffer';

// Polyfill Buffer for the browser if needed, or use Uint8Array
// tweetnacl uses Uint8Array

export interface KeyPair {
  publicKey: string;
  secretKey: string;
}

export interface Transaction {
  sender: string;
  receiver: string;
  amount: number;
  timestamp: number;
  nonce: number;
  signature: string;
}

export const generateKeyPair = (): KeyPair => {
  const keys = nacl.sign.keyPair();
  return {
    publicKey: Buffer.from(keys.publicKey).toString('hex'),
    secretKey: Buffer.from(keys.secretKey).toString('hex'),
  };
};

export const signTransaction = (
  senderSecretKey: string,
  data: Omit<Transaction, 'signature'>
): string => {
  const msg = JSON.stringify(data);
  const msgUint8 = new TextEncoder().encode(msg);
  const secretKeyUint8 = Buffer.from(senderSecretKey, 'hex');
  const signature = nacl.sign.detached(msgUint8, secretKeyUint8);
  return Buffer.from(signature).toString('hex');
};

export const verifyTransaction = (tx: Transaction): boolean => {
  const { signature, ...data } = tx;
  const msg = JSON.stringify(data);
  const msgUint8 = new TextEncoder().encode(msg);
  const sigUint8 = Buffer.from(signature, 'hex');
  const pubKeyUint8 = Buffer.from(tx.sender, 'hex');
  return nacl.sign.detached.verify(msgUint8, sigUint8, pubKeyUint8);
};
