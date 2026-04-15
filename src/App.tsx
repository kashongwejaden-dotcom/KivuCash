/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bluetooth, 
  Send, 
  Download, 
  ShieldCheck, 
  Zap, 
  WifiOff, 
  RefreshCw,
  History,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Copy,
  User,
  QrCode
} from 'lucide-react';
import { Wallet, WalletState } from './lib/wallet';
import { Transaction } from './lib/crypto';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type Screen = 'home' | 'send' | 'receive' | 'success' | 'recharge';

// --- Components ---

const PhoneFrame = ({ 
  children, 
  title, 
  status,
  currentScreen,
  onBack
}: { 
  children: React.ReactNode, 
  title: string, 
  status: string,
  currentScreen: Screen,
  onBack?: () => void
}) => (
  <div className="relative mx-auto w-[300px] h-[620px] bg-zinc-950 rounded-[3.5rem] border-[10px] border-zinc-900 shadow-2xl overflow-hidden flex flex-col ring-1 ring-zinc-800">
    {/* Notch */}
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-7 bg-zinc-900 rounded-b-3xl z-30" />
    
    {/* Status Bar */}
    <div className="pt-9 pb-2 px-6 flex justify-between items-center z-20 bg-zinc-950/80 backdrop-blur-md">
      <div className="flex items-center gap-1.5">
        {currentScreen !== 'home' && onBack && (
          <button onClick={onBack} className="p-1 -ml-2 hover:bg-zinc-800 rounded-full transition-colors">
            <ArrowLeft size={16} className="text-zinc-400" />
          </button>
        )}
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">{title}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", status === 'online' ? 'bg-emerald-500' : 'bg-amber-500')} />
        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">{status}</span>
      </div>
    </div>

    {/* Content Area */}
    <div className="flex-1 overflow-y-auto px-5 pb-8 scrollbar-hide relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>

    {/* Home Indicator */}
    <div className="h-1.5 w-32 bg-zinc-800 mx-auto mb-2.5 rounded-full shrink-0" />
  </div>
);

const TransactionCard = ({ tx, isSender }: { tx: Transaction, isSender: boolean, key?: string }) => (
  <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-2xl mb-3 hover:border-zinc-700 transition-colors">
    <div className="flex justify-between items-start mb-2">
      <div className="flex items-center gap-2">
        <div className={cn("w-2 h-2 rounded-full", isSender ? "bg-rose-500" : "bg-emerald-500")} />
        <span className={cn("text-[10px] font-bold uppercase tracking-wider", isSender ? "text-rose-400" : "text-emerald-400")}>
          {isSender ? "Sent" : "Received"}
        </span>
      </div>
      <span className="text-[9px] font-mono text-zinc-600">
        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
    <div className="flex justify-between items-end">
      <span className="text-lg font-bold text-zinc-100">{tx.amount} DoK</span>
      <div className="flex flex-col items-end">
        <span className="text-[7px] font-mono text-zinc-700 uppercase mb-0.5">Signature Hash</span>
        <span className="text-[8px] font-mono text-zinc-500 truncate w-20 text-right">
          {tx.signature.slice(0, 12)}...
        </span>
      </div>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  // Alice State
  const [aliceWallet] = useState<Wallet>(new Wallet());
  const [aliceState, setAliceState] = useState<WalletState>(aliceWallet.getState());
  const [aliceScreen, setAliceScreen] = useState<Screen>('home');

  // Bob State
  const [bobWallet] = useState<Wallet>(new Wallet());
  const [bobState, setBobState] = useState<WalletState>(bobWallet.getState());
  const [bobScreen, setBobScreen] = useState<Screen>('home');
  
  // Shared Transfer State
  const [transferAmount, setTransferAmount] = useState<string>("120");
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferStep, setTransferStep] = useState<number>(0);
  const [pendingTx, setPendingTx] = useState<Transaction | null>(null);

  const startTransfer = async () => {
    setIsTransferring(true);
    setAliceScreen('send');
    setTransferStep(1);

    // Step 1: Alice signs
    await new Promise(r => setTimeout(r, 1000));
    const amount = parseInt(transferAmount);
    
    try {
      const tx = aliceWallet.createPayment(bobWallet.getPublicKey(), amount);
      setAliceState(aliceWallet.getState());
      setPendingTx(tx);
      setTransferStep(2);

      // Step 2: Bob must be on receive screen
      setBobScreen('receive');
      await new Promise(r => setTimeout(r, 1500));
      setTransferStep(3);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Transfer failed");
      setIsTransferring(false);
      setTransferStep(0);
    }
  };

  const confirmReceive = async () => {
    if (!pendingTx) return;
    setTransferStep(4);
    
    await new Promise(r => setTimeout(r, 1000));
    bobWallet.receivePayment(pendingTx);
    setBobState(bobWallet.getState());
    
    setAliceScreen('success');
    setBobScreen('success');
    
    await new Promise(r => setTimeout(r, 2000));
    setAliceScreen('home');
    setBobScreen('home');
    setIsTransferring(false);
    setTransferStep(0);
    setPendingTx(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-200 p-6 md:p-12 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-emerald-500/20">
                <Zap className="text-zinc-950 fill-current" size={32} />
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tight text-white">KivuCash</h1>
                <p className="text-emerald-500 font-mono text-[10px] uppercase tracking-[0.3em] font-bold">Offline-First MVP</p>
              </div>
            </div>
            <p className="text-lg text-zinc-500 max-w-xl leading-relaxed">
              A high-fidelity simulation of the Flutter mobile app. 
              Testing <span className="text-zinc-300">Ed25519 signatures</span> and <span className="text-zinc-300">P2P Bluetooth handshakes</span> in a browser environment.
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl">
            <div className="text-right">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Network Status</div>
              <div className="flex items-center gap-2 text-amber-500 font-mono text-xs font-bold">
                <WifiOff size={14} /> OFFLINE MESH ACTIVE
              </div>
            </div>
          </div>
        </header>

        <div className="grid xl:grid-cols-12 gap-16 items-start">
          {/* Left: Alice's Device */}
          <div className="xl:col-span-4 flex flex-col items-center">
            <PhoneFrame 
              title="Alice's Phone" 
              status="offline" 
              currentScreen={aliceScreen}
              onBack={() => setAliceScreen('home')}
            >
              {aliceScreen === 'home' && (
                <div className="pt-4">
                  <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] mb-8 text-center">
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-2">Total Balance</div>
                    <div className="text-4xl font-black text-white mb-1">{aliceState.balance} DoK</div>
                    <div className="text-[10px] text-emerald-500 font-mono">Verified Offline</div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-10">
                    <button 
                      onClick={() => setAliceScreen('send')}
                      className="flex flex-col items-center gap-3 p-5 bg-emerald-500 text-zinc-950 rounded-3xl hover:bg-emerald-400 transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
                    >
                      <Send size={24} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Send</span>
                    </button>
                    <button 
                      onClick={() => setAliceScreen('receive')}
                      className="flex flex-col items-center gap-3 p-5 bg-zinc-900 border border-zinc-800 text-white rounded-3xl hover:bg-zinc-800 transition-all active:scale-95"
                    >
                      <Download size={24} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Receive</span>
                    </button>
                    <button 
                      onClick={() => setAliceScreen('recharge')}
                      className="col-span-2 flex items-center justify-center gap-3 p-4 bg-zinc-900 border border-zinc-800 text-orange-400 rounded-2xl hover:bg-zinc-800 transition-all active:scale-95"
                    >
                      <QrCode size={20} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Recharge Wallet</span>
                    </button>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                        <History size={12} /> Recent Activity
                      </h3>
                    </div>
                    <div className="space-y-1">
                      {aliceState.transactions.slice().reverse().map(tx => (
                        <TransactionCard key={tx.signature} tx={tx} isSender={tx.sender === aliceState.keyPair.publicKey} />
                      ))}
                      {aliceState.transactions.length === 0 && (
                        <div className="py-12 flex flex-col items-center justify-center gap-3 opacity-20">
                          <History size={32} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">No History</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {aliceScreen === 'send' && (
                <div className="pt-4">
                  <h2 className="text-xl font-bold mb-6">Send Payment</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2.5">Recipient Public ID</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          readOnly
                          value={bobState.keyPair.publicKey.slice(0, 24) + "..."}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3.5 text-xs font-mono text-zinc-400"
                        />
                        <User className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700" size={16} />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-2.5">Amount (DoK)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">DoK</span>
                        <input 
                          type="number" 
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-12 pr-4 py-3.5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      <button 
                        onClick={startTransfer}
                        disabled={isTransferring}
                        className="w-full bg-emerald-500 text-zinc-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all disabled:opacity-50"
                      >
                        {isTransferring ? <RefreshCw className="animate-spin" size={20} /> : <Bluetooth size={20} />}
                        {isTransferring ? "Broadcasting..." : "Initiate P2P Transfer"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {aliceScreen === 'recharge' && (
                <div className="pt-4 flex flex-col h-full">
                  <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] mb-8 text-center">
                    <div className="w-16 h-16 bg-orange-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <QrCode size={32} className="text-orange-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Scan Voucher</h3>
                    <p className="text-xs text-zinc-500">Scan a KivuCash scratch card or agent QR code to top up your balance.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <button 
                      onClick={() => {
                        setAliceState(prev => ({ ...prev, balance: prev.balance + 50 }));
                        setAliceScreen('home');
                      }}
                      className="w-full bg-orange-500 text-zinc-950 font-bold py-4 rounded-2xl hover:bg-orange-400 transition-all active:scale-95"
                    >
                      Redeem 50 DoK Voucher
                    </button>
                    <button 
                      onClick={() => {
                        setAliceState(prev => ({ ...prev, balance: prev.balance + 100 }));
                        setAliceScreen('home');
                      }}
                      className="w-full bg-zinc-900 border border-zinc-800 text-white font-bold py-4 rounded-2xl hover:bg-zinc-800 transition-all active:scale-95"
                    >
                      Redeem 100 DoK Voucher
                    </button>
                  </div>
                </div>
              )}

              {aliceScreen === 'success' && (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/40"
                  >
                    <CheckCircle2 size={40} className="text-zinc-950" />
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2">Sent!</h2>
                  <p className="text-zinc-500 text-sm">Transaction signed and delivered via Bluetooth.</p>
                </div>
              )}
            </PhoneFrame>
          </div>

          {/* Middle: P2P Bridge Visualization */}
          <div className="xl:col-span-4 flex flex-col items-center justify-center gap-8 py-12">
            <div className="w-full max-w-xs space-y-8">
              <div className="text-center">
                <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.4em] mb-8">P2P Handshake Logic</h3>
                
                <div className="space-y-4">
                  {[
                    { step: 1, label: "Ed25519 Signing", icon: Lock, color: "text-emerald-500" },
                    { step: 2, label: "Nearby Discovery", icon: Bluetooth, color: "text-blue-500" },
                    { step: 3, label: "Payload Exchange", icon: RefreshCw, color: "text-amber-500" },
                    { step: 4, label: "Signature Verification", icon: ShieldCheck, color: "text-purple-500" }
                  ].map((s) => (
                    <motion.div 
                      key={s.step}
                      animate={{ 
                        opacity: transferStep >= s.step ? 1 : 0.2,
                        x: transferStep === s.step ? 5 : 0
                      }}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-2xl border transition-all",
                        transferStep === s.step ? "bg-zinc-900 border-zinc-700" : "bg-transparent border-transparent"
                      )}
                    >
                      <div className={cn("w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center", transferStep >= s.step ? s.color : "text-zinc-800")}>
                        <s.icon size={20} className={cn(transferStep === s.step && "animate-pulse")} />
                      </div>
                      <div className="text-left">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Step 0{s.step}</div>
                        <div className="text-xs font-bold">{s.label}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {isTransferring && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-[2rem] shadow-2xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Active Payload</span>
                  </div>
                  <div className="font-mono text-[9px] text-zinc-500 break-all leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5">
                    {pendingTx ? JSON.stringify(pendingTx).slice(0, 180) + "..." : "Generating signed voucher..."}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right: Bob's Device */}
          <div className="xl:col-span-4 flex flex-col items-center">
            <PhoneFrame 
              title="Bob's Phone" 
              status="offline" 
              currentScreen={bobScreen}
              onBack={() => setBobScreen('home')}
            >
              {bobScreen === 'home' && (
                <div className="pt-4">
                  <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] mb-8 text-center">
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mb-2">Total Balance</div>
                    <div className="text-4xl font-black text-white mb-1">{bobState.balance} DoK</div>
                    <div className="text-[10px] text-emerald-500 font-mono">Verified Offline</div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-10">
                    <button 
                      onClick={() => setBobScreen('send')}
                      className="flex flex-col items-center gap-3 p-5 bg-zinc-900 border border-zinc-800 text-white rounded-3xl hover:bg-zinc-800 transition-all active:scale-95"
                    >
                      <Send size={24} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Send</span>
                    </button>
                    <button 
                      onClick={() => setBobScreen('receive')}
                      className="flex flex-col items-center gap-3 p-5 bg-emerald-500 text-zinc-950 rounded-3xl hover:bg-emerald-400 transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
                    >
                      <Download size={24} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Receive</span>
                    </button>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                        <History size={12} /> Recent Activity
                      </h3>
                    </div>
                    <div className="space-y-1">
                      {bobState.transactions.slice().reverse().map(tx => (
                        <TransactionCard key={tx.signature} tx={tx} isSender={tx.sender === bobState.keyPair.publicKey} />
                      ))}
                      {bobState.transactions.length === 0 && (
                        <div className="py-12 flex flex-col items-center justify-center gap-3 opacity-20">
                          <History size={32} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">No History</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {bobScreen === 'receive' && (
                <div className="pt-4 h-full flex flex-col">
                  <h2 className="text-xl font-bold mb-6">Receive Payment</h2>
                  
                  {!pendingTx ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
                      <div className="relative">
                        <QrCode size={160} className="text-zinc-800" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Bluetooth size={48} className="text-emerald-500 animate-pulse" />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-bold mb-1">Waiting for Sender</p>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Broadcasting Public ID...</p>
                      </div>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex-1 flex flex-col"
                    >
                      <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl mb-8 text-center">
                        <div className="text-[10px] text-emerald-500 uppercase font-bold tracking-widest mb-3">Incoming Voucher</div>
                        <div className="text-4xl font-black text-white mb-2">{pendingTx.amount} DoK</div>
                        <div className="text-[10px] text-zinc-500 font-mono break-all">
                          From: {pendingTx.sender.slice(0, 16)}...
                        </div>
                      </div>

                      <div className="space-y-4 mt-auto">
                        <div className="flex items-center gap-3 p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                          <ShieldCheck className="text-emerald-500" size={20} />
                          <div className="text-left">
                            <div className="text-[9px] font-bold text-zinc-500 uppercase">Security Check</div>
                            <div className="text-[10px] font-bold">Valid Ed25519 Signature</div>
                          </div>
                        </div>

                        <button 
                          onClick={confirmReceive}
                          className="w-full bg-emerald-500 text-zinc-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all"
                        >
                          <CheckCircle2 size={20} />
                          Accept & Verify
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {bobScreen === 'success' && (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/40"
                  >
                    <CheckCircle2 size={40} className="text-zinc-950" />
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-2">Received!</h2>
                  <p className="text-zinc-500 text-sm">Funds verified and added to local ledger.</p>
                </div>
              )}
            </PhoneFrame>
          </div>
        </div>
      </div>
    </div>
  );
}
