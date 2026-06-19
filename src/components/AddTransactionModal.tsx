import React, { useState } from 'react';
import { Transaction } from '../types.ts';
import { X, Plus, AlertTriangle } from 'lucide-react';

interface AddTransactionModalProps {
  onClose: () => void;
  onAdd: (tx: Omit<Transaction, 'id' | 'logoText' | 'date'>) => void;
}

export default function AddTransactionModal({ onClose, onAdd }: AddTransactionModalProps) {
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Food & Dining');
  const [method, setMethod] = useState('Visa •••• 4242');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amtNum = parseFloat(amount);
    if (!merchant.trim() || isNaN(amtNum) || amtNum <= 0) {
      alert("Please provide a valid merchant name and numeric quantity values.");
      return;
    }

    onAdd({
      merchant,
      category,
      method,
      amount: type === 'expense' ? -amtNum : amtNum
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl p-6 w-full max-w-sm relative shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-md font-bold text-white mb-4 flex items-center gap-1.5">
          <Plus className="w-5 h-5 text-secondary animate-pulse" />
          <span>Post Ledger Transaction</span>
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Merchant Name</label>
            <input 
              type="text" 
              required
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g. Netflix, Trader Joe's"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Ledger Category</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 transition-all cursor-pointer"
              >
                <option value="Food & Dining" className="bg-slate-950 text-white">Food & Dining</option>
                <option value="Housing" className="bg-slate-950 text-white">Housing</option>
                <option value="Transport" className="bg-slate-950 text-white">Transport</option>
                <option value="Entertainment" className="bg-slate-950 text-white">Entertainment</option>
                <option value="Income" className="bg-slate-950 text-white">Direct Income</option>
                <option value="Subscriptions" className="bg-slate-950 text-white">Subscriptions</option>
                <option value="Misc" className="bg-slate-950 text-white">Misc</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Payment System</label>
              <select 
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 transition-all cursor-pointer"
              >
                <option value="Visa •••• 4242" className="bg-slate-950 text-white">Visa •••• 4242</option>
                <option value="Amex •••• 1001" className="bg-slate-950 text-white">Amex •••• 1001</option>
                <option value="Bank Acct •••• 1122" className="bg-slate-950 text-white">Bank Acct •••• 1122</option>
                <option value="Direct Deposit" className="bg-slate-950 text-white">Direct Deposit</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Flow Structure</label>
              <div className="flex bg-white/5 rounded-xl border border-white/10 p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold font-mono transition-all cursor-pointer ${
                    type === 'expense' 
                      ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                      : 'text-white/40 hover:text-white'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold font-mono transition-all cursor-pointer ${
                    type === 'income' 
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' 
                      : 'text-white/40 hover:text-white'
                  }`}
                >
                  Income
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Total Capital ($)</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 24.50"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary transition-all font-mono"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-all font-sans cursor-pointer mt-2 shadow-lg shadow-white/5"
          >
            Affix Ledger Entry
          </button>
        </form>
      </div>
    </div>
  );
}
