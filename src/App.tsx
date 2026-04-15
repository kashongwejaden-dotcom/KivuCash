/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, 
  Bluetooth, 
  Send, 
  Download, 
  ShieldCheck, 
  Zap, 
  WifiOff, 
  RefreshCw, 
  History,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Wallet as WalletIcon,
  Globe,
  Lock
} from 'lucide-react';
import { Wallet, WalletState } from './lib/wallet';
import { Transaction } from './lib/crypto';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const PhoneFrame = ({ children, title, status }: { children: React.ReactNode, title: string, status: string }) => (
  <div className="relative mx-auto w-[280px] h-[580px] bg-zinc-900 rounded-[3rem] border-8 border-zinc-800 shadow-2xl overflow-hidden flex flex-col">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-800 rounded-b-2xl z-20" />
    <div className="flex-1 overflow-y-auto pt-8 pb-4 px-4 scrollbar-hide">
      <div className="flex justify-between items-center mb-6 px-2">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{title}</span>
        <div className="flex items-center gap-1">
          <div className={cn("w-1.5 h-1.5 rounded-full", status === 'online' ? 'bg-emerald-500' : 'bg-amber-500')} />
          <span className="text-[10px] font-mono text-zinc-500 uppercase">{status}</span>
        </div>
      </div>
      {children}
    </div>
    <div className="h-1 w-24 bg-zinc-800 mx-auto mb-2 rounded-full" />
  </div>
);

const TransactionCard = ({ tx, isSender }: { tx: Transaction, isSender: boolean, key?: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-zinc-800/50 border border-zinc-700/50 p-3 rounded-xl mb-2"
  >
    <div className="flex justify-between items-start mb-1">
      <span className={cn("text-[10px] font-bold uppercase", isSender ? "text-rose-400" : "text-emerald-400")}>
        {isSender ? "Sent" : "Received"}
      </span>
      <span className="text-[10px] font-mono text-zinc-500">
        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium">${tx.amount}</span>
      <span className="text-[8px] font-mono text-zinc-600 truncate w-24 text-right">
        {tx.signature.slice(0, 16)}...
      </span>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [aliceWallet, setAliceWallet] = useState<Wallet>(new Wallet());
  const [bobWallet, setBobWallet] = useState<Wallet>(new Wallet());
  const [aliceState, setAliceState] = useState<WalletState>(aliceWallet.getState());
  const [bobState, setBobState] = useState<WalletState>(bobWallet.getState());
  
  const [transferAmount, setTransferAmount] = useState<string>("50");
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferStep, setTransferStep] = useState<number>(0);

  const handleTransfer = async () => {
    if (isTransferring) return;
    setIsTransferring(true);
    setTransferStep(1);

    // Step 1: Alice signs transaction
    await new Promise(r => setTimeout(r, 800));
    const amount = parseInt(transferAmount);
    
    try {
      const tx = aliceWallet.createPayment(bobWallet.getPublicKey(), amount);
      setAliceState(aliceWallet.getState());
      setTransferStep(2);

      // Step 2: Bluetooth "Handshake" simulation
      await new Promise(r => setTimeout(r, 1200));
      setTransferStep(3);

      // Step 3: Bob receives and verifies
      await new Promise(r => setTimeout(r, 800));
      bobWallet.receivePayment(tx);
      setBobState(bobWallet.getState());
      setTransferStep(4);

      // Step 4: Success
      await new Promise(r => setTimeout(r, 1500));
      setIsTransferring(false);
      setTransferStep(0);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Transfer failed");
      setIsTransferring(false);
      setTransferStep(0);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-200 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Zap className="text-zinc-950 fill-current" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">KivuCash</h1>
              <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">Offline Digital Liquidity</p>
            </div>
          </div>
          <p className="text-xl text-zinc-400 max-w-2xl leading-relaxed">
            A distributed payment architecture for conflict zones and low-infrastructure regions. 
            Secure, signed transactions that propagate via local mesh networks.
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Architecture Panel */}
          <div className="lg:col-span-4 space-y-8">
            <section>
              <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                <ShieldCheck size={14} /> Core Architecture
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl">
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Lock size={16} className="text-emerald-500" /> Ed25519 Signing
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Every transaction is cryptographically signed on-device. No central server needed for verification.
                  </p>
                </div>
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl">
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Bluetooth size={16} className="text-blue-500" /> P2P Mesh Sync
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Uses Nearby Connections API. Devices exchange signed vouchers when in proximity.
                  </p>
                </div>
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl">
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <RefreshCw size={16} className="text-amber-500" /> Gossip Propagation
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Transactions "hop" between devices until they reach a node with internet access for final clearing.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-3xl">
              <h2 className="text-sm font-bold text-emerald-400 mb-4">Double-Spend Mitigation</h2>
              <ul className="space-y-3 text-xs text-zinc-400">
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                  <span><strong>Sequence Numbers:</strong> Strict ordering of txs per wallet prevents replay.</span>
                </li>
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                  <span><strong>Offline Limits:</strong> Max $200 total spend before mandatory cloud sync.</span>
                </li>
                <li className="flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                  <span><strong>Trust Tiers:</strong> Merchants verify sync history before high-value txs.</span>
                </li>
              </ul>
            </section>
          </div>

          {/* Simulator Panel */}
          <div className="lg:col-span-8 bg-zinc-900/50 border border-zinc-800 rounded-[3rem] p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <div className="flex items-center gap-2 text-zinc-500 font-mono text-[10px] uppercase">
                <WifiOff size={14} /> Offline Mode Active
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-center justify-center relative">
              {/* Alice's Phone */}
              <PhoneFrame title="Alice's Wallet" status="offline">
                <div className="mb-6">
                  <div className="text-[10px] text-zinc-500 uppercase mb-1">Balance</div>
                  <div className="text-3xl font-bold">${aliceState.balance}</div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase block mb-2">Send to Bob</label>
                    <div className="flex gap-2">
                      <input 
                        type="number" 
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm w-full focus:outline-none focus:border-emerald-500 transition-colors"
                        placeholder="Amount"
                      />
                      <button 
                        onClick={handleTransfer}
                        disabled={isTransferring}
                        className="bg-emerald-500 text-zinc-950 p-2 rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50"
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-800">
                    <div className="text-[10px] text-zinc-500 uppercase mb-3 flex items-center gap-1">
                      <History size={10} /> History
                    </div>
                    {aliceState.transactions.slice().reverse().map(tx => (
                      <TransactionCard key={tx.signature} tx={tx} isSender={tx.sender === aliceState.keyPair.publicKey} />
                    ))}
                    {aliceState.transactions.length === 0 && (
                      <div className="text-[10px] text-zinc-600 italic text-center py-4">No transactions yet</div>
                    )}
                  </div>
                </div>
              </PhoneFrame>

              {/* P2P Animation Bridge */}
              <div className="flex flex-col items-center justify-center gap-4 w-24">
                <AnimatePresence mode="wait">
                  {isTransferring ? (
                    <motion.div 
                      key="transferring"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="relative">
                        <Bluetooth className="text-blue-500 animate-pulse" size={32} />
                        <motion.div 
                          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute inset-0 bg-blue-500/20 rounded-full"
                        />
                      </div>
                      <div className="text-[8px] font-mono text-center text-zinc-500 uppercase leading-tight">
                        {transferStep === 1 && "Signing Payload..."}
                        {transferStep === 2 && "Searching P2P..."}
                        {transferStep === 3 && "Exchanging Keys..."}
                        {transferStep === 4 && "Verifying Sig..."}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center gap-2 opacity-20"
                    >
                      <Bluetooth size={24} />
                      <div className="text-[8px] font-mono text-center uppercase">Ready</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bob's Phone */}
              <PhoneFrame title="Bob's Wallet" status="offline">
                <div className="mb-6">
                  <div className="text-[10px] text-zinc-500 uppercase mb-1">Balance</div>
                  <div className="text-3xl font-bold">${bobState.balance}</div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-zinc-800/30 border border-zinc-800 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2">
                    <Download size={24} className="text-zinc-600" />
                    <span className="text-[10px] text-zinc-500 uppercase">Awaiting Payment</span>
                  </div>

                  <div className="pt-4 border-t border-zinc-800">
                    <div className="text-[10px] text-zinc-500 uppercase mb-3 flex items-center gap-1">
                      <History size={10} /> History
                    </div>
                    {bobState.transactions.slice().reverse().map(tx => (
                      <TransactionCard key={tx.signature} tx={tx} isSender={tx.sender === bobState.keyPair.publicKey} />
                    ))}
                    {bobState.transactions.length === 0 && (
                      <div className="text-[10px] text-zinc-600 italic text-center py-4">No transactions yet</div>
                    )}
                  </div>
                </div>
              </PhoneFrame>
            </div>

            {/* Transaction Flow Visualization */}
            <div className="mt-12 p-6 bg-zinc-950/50 rounded-3xl border border-zinc-800">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Transaction Lifecycle</h3>
              <div className="flex flex-col md:flex-row justify-between gap-4">
                {[
                  { icon: Lock, label: "Sign", desc: "Local Ed25519" },
                  { icon: Bluetooth, label: "Broadcast", desc: "Nearby API" },
                  { icon: CheckCircle2, label: "Verify", desc: "Sig Check" },
                  { icon: History, label: "Ledger", desc: "Local Append" },
                  { icon: Globe, label: "Sync", desc: "Gossip Cloud" }
                ].map((step, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center text-center gap-2">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border",
                      transferStep > i ? "bg-emerald-500 border-emerald-500 text-zinc-950" : "bg-zinc-900 border-zinc-800 text-zinc-500"
                    )}>
                      <step.icon size={18} />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase">{step.label}</div>
                      <div className="text-[8px] text-zinc-600">{step.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
