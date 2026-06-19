import React, { useState, useMemo } from 'react';
import { Transaction } from '../types.ts';
import { Search, Filter, Trash2, ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface TransactionLedgerViewProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
}

export default function TransactionLedgerView({ transactions, onDeleteTransaction }: TransactionLedgerViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Search and Filter logic
  const filteredTxs = useMemo(() => {
    return transactions.filter(tx => {
      const matchSearch = tx.merchant.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.method.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchCategory = categoryFilter === 'All' ? true : tx.category === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [transactions, searchTerm, categoryFilter]);

  // Unique categories list
  const categories = useMemo(() => {
    const list = new Set(transactions.map(t => t.category));
    return ['All', ...Array.from(list)];
  }, [transactions]);

  // Format currency
  const formatValue = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Transaction Ledger</h1>
          <p className="text-xs text-[#c2c6d6] font-mono mt-0.5">Chronological record of account entries</p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Search Input */}
          <div className="relative flex items-center flex-1 md:flex-initial">
            <Search className="w-4 h-4 absolute left-3.5 text-white/40" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ledger..."
              className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-secondary focus:bg-white/10 w-full md:w-56 transition-all"
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative flex items-center">
            <Filter className="w-4 h-4 absolute left-3.5 text-white/40 pointer-events-none" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-8 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 cursor-pointer appearance-none"
            >
              {categories.map((c) => (
                <option key={c} value={c} className="bg-slate-950 text-white">{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Ledger Table Container */}
      <div className="glass rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/40 text-[10px] uppercase tracking-widest font-mono bg-white/[0.02]">
                <th className="py-4 px-6 font-semibold">Merchant</th>
                <th className="py-4 px-6 font-semibold">Date Recorded</th>
                <th className="py-4 px-6 font-semibold">Category</th>
                <th className="py-4 px-6 font-semibold">Payment Method</th>
                <th className="py-4 px-6 font-semibold text-right">Amount</th>
                <th className="py-4 px-6 font-semibold text-center w-20">Clear</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-white/5 text-white/80">
              {filteredTxs.length > 0 ? (
                filteredTxs.map((tx) => {
                  const isIncome = tx.amount > 0;
                  return (
                    <tr 
                      key={tx.id} 
                      className="border-b border-white/5 hover:bg-white/5 transition-colors duration-200 group"
                    >
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl font-mono font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                          isIncome 
                            ? 'bg-secondary/20 text-secondary border border-secondary/25' 
                            : 'bg-white/5 border border-white/10 text-white/60'
                        }`}>
                          {tx.logoText}
                        </div>
                        <span className="font-bold text-white">{tx.merchant}</span>
                      </td>
                      <td className="py-4 px-6 text-white/40 text-xs font-mono">{tx.date}</td>
                      <td className="py-4 px-6 text-white text-xs">
                        <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-lg text-secondary font-mono text-[10px]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-white/40 text-xs font-mono">{tx.method}</td>
                      <td className={`py-4 px-6 text-right font-mono font-bold ${
                        isIncome ? 'text-secondary' : 'text-white'
                      }`}>
                        {isIncome ? '+' : '-'}{formatValue(Math.abs(tx.amount))}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="text-white/40 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition-all active:scale-95 cursor-pointer opacity-0 group-hover:opacity-100"
                          title="Purge transaction from ledger"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/40 text-xs font-mono">
                    No transactions match the search filters. Click "New Transaction" in the sidebar to populate items.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
