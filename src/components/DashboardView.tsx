import React, { useMemo } from 'react';
import { Transaction } from '../types.ts';
import { ArrowUpRight, TrendingUp, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardViewProps {
  transactions: Transaction[];
  onNavigateToTx: () => void;
}

export default function DashboardView({ transactions, onNavigateToTx }: DashboardViewProps) {
  // Compute dynamic stats based on transaction history
  const stats = useMemo(() => {
    let incomeSum = 8400.00;
    let spendSum = 4120.00;
    let netWorthSum = 124500.00;
    let liquidCashSum = 14230.50;

    // We add dynamic transactions added by user to stats
    transactions.forEach(tx => {
      // Just adjust base levels based on standard preloaded tx id prefixes
      if (tx.id.startsWith('user-')) {
        if (tx.amount > 0) {
          incomeSum += tx.amount;
          netWorthSum += tx.amount;
          liquidCashSum += tx.amount;
        } else {
          spendSum += Math.abs(tx.amount);
          netWorthSum += tx.amount; // amount is negative
          liquidCashSum += tx.amount;
        }
      }
    });

    return {
      netWorth: netWorthSum,
      liquidCash: liquidCashSum,
      income: incomeSum,
      spend: spendSum,
    };
  }, [transactions]);

  // Format currency helper
  const formatValue = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-6"
    >
      {/* Row 1: KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Net Worth */}
        <div className="glass rounded-2xl p-6 relative overflow-hidden group shadow-xl">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#c084fc]/30 scale-y-0 group-hover:scale-y-100 transition-all duration-300" />
          <h3 className="text-white/60 font-sans text-xs uppercase tracking-widest font-bold mb-2">Total Net Worth</h3>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold tracking-tight text-white font-mono">
              {formatValue(stats.netWorth)}
            </span>
            <span className="text-emerald-400 text-sm font-semibold flex items-center bg-emerald-500/10 px-2.5 py-1 rounded ml-2 shadow-[0_0_10px_rgba(16,185,129,0.1)]">
              <ArrowUpRight className="w-4 h-4 mr-0.5" />
              <span>4.2%</span>
            </span>
          </div>
        </div>

        {/* Liquid Cash */}
        <div className="glass rounded-2xl p-6 relative overflow-hidden group shadow-xl">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#c084fc]/30 scale-y-0 group-hover:scale-y-100 transition-all duration-300" />
          <h3 className="text-white/60 font-sans text-xs uppercase tracking-widest font-bold mb-2">Liquid Cash</h3>
          <div className="mt-1">
            <span className="text-2xl font-bold tracking-tight text-white font-mono">
              {formatValue(stats.liquidCash)}
            </span>
          </div>
        </div>

        {/* Monthly Income */}
        <div className="glass rounded-2xl p-6 relative overflow-hidden group shadow-xl">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/30 scale-y-0 group-hover:scale-y-100 transition-all duration-300" />
          <h3 className="text-white/60 font-sans text-xs uppercase tracking-widest font-bold mb-2">Monthly Income</h3>
          <div className="mt-1">
            <span className="text-2xl font-bold tracking-tight text-emerald-400 font-mono">
              {formatValue(stats.income)}
            </span>
          </div>
        </div>

        {/* Monthly Spend */}
        <div className="glass rounded-2xl p-6 relative overflow-hidden group shadow-xl">
          <div className="absolute top-0 left-0 w-1 h-full bg-rose-500/30 scale-y-0 group-hover:scale-y-100 transition-all duration-300" />
          <h3 className="text-white/60 font-sans text-xs uppercase tracking-widest font-bold mb-2">Monthly Spend</h3>
          <div className="mt-1">
            <span className="text-2xl font-bold tracking-tight text-rose-300 font-mono">
              {formatValue(stats.spend)}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Charts Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cash Flow Line Chart Card */}
        <div className="glass rounded-2xl p-6 lg:col-span-2 shadow-2xl">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/10">
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#c084fc]" />
              <span>Cash Flow Overview</span>
            </h2>
            <div className="flex items-center gap-1 text-white/50 text-xs font-mono">
              <span>H1 Period Analytics</span>
              <Info className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
            </div>
          </div>

          <div className="h-64 relative w-full flex flex-col justify-end">
            {/* Draw perfect vector curves with background area gradients */}
            <svg className="absolute inset-0 w-full h-[85%] mt-4" viewBox="0 0 600 200" preserveAspectRatio="none">
              <defs>
                {/* Income Gradient */}
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c084fc" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#c084fc" stopOpacity="0.0" />
                </linearGradient>
                {/* Expenses Gradient */}
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="50" x2="600" y2="50" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
              <line x1="0" y1="150" x2="600" y2="150" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />

              {/* Shaded Area: Income */}
              <path 
                d="M 10,165 C 100,140 150,150 240,110 C 330,80 400,90 490,60 C 530,50 560,40 590,45 L 590,200 L 10,200 Z" 
                fill="url(#incomeGrad)" 
              />
              {/* Stroke Line: Income */}
              <path 
                d="M 10,165 C 100,140 150,150 240,110 C 330,80 400,90 490,60 C 530,50 560,40 590,45" 
                fill="none" 
                stroke="#c084fc" 
                strokeWidth="3.5" 
                strokeLinecap="round"
              />

              {/* Shaded Area: Expenses */}
              <path 
                d="M 10,180 C 100,170 150,175 240,150 C 330,160 400,120 490,125 C 530,110 560,80 590,135 L 590,200 L 10,200 Z" 
                fill="url(#expenseGrad)" 
              />
              {/* Stroke Line: Expenses */}
              <path 
                d="M 10,180 C 100,170 150,175 240,150 C 330,160 400,120 490,125 C 530,110 560,80 590,135" 
                fill="none" 
                stroke="#818cf8" 
                strokeWidth="3" 
                strokeLinecap="round"
              />

              {/* Data points */}
              <circle cx="240" cy="110" r="4" fill="#c084fc" stroke="#020617" strokeWidth="1.5" />
              <circle cx="490" cy="60" r="4" fill="#c084fc" stroke="#020617" strokeWidth="1.5" />
              <circle cx="590" cy="135" r="4" fill="#818cf8" stroke="#020617" strokeWidth="1.5" />
            </svg>

            {/* X-Axis Grid Labels */}
            <div className="w-full border-t border-white/10 pt-3 flex justify-between font-mono text-[11px] text-white/50 px-1 select-none z-10">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>
          </div>

          {/* Chart Legends */}
          <div className="flex gap-6 mt-6 justify-center text-xs font-medium text-white/60">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#c084fc] shadow-[0_0_8px_rgba(192,132,252,0.4)]" />
              <span>Income</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#818cf8] shadow-[0_0_8px_rgba(129,140,248,0.4)]" />
              <span>Expenses</span>
            </div>
          </div>
        </div>

        {/* Expense Distribution Card */}
        <div className="glass rounded-2xl p-6 shadow-2xl flex flex-col">
          <div className="mb-4 pb-2 border-b border-white/10">
            <h2 className="text-lg font-bold tracking-tight text-white">
              Expense Distribution
            </h2>
          </div>

          {/* Donut graphic */}
          <div className="relative h-44 flex items-center justify-center my-2">
            <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 36 36">
              {/* Grid guide */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
              
              {/* Category 1: Housing 40% */}
              <circle 
                cx="18" cy="18" r="15.915" 
                fill="none" 
                stroke="#818cf8" 
                strokeWidth="4" 
                strokeDasharray="40 100" 
                strokeDashoffset="0"
                className="hover:stroke-indigo-400 transition-all duration-300"
              />
              
              {/* Category 2: Food 20% */}
              <circle 
                cx="18" cy="18" r="15.915" 
                fill="none" 
                stroke="#c084fc" 
                strokeWidth="4" 
                strokeDasharray="20 100" 
                strokeDashoffset="-40"
                className="hover:stroke-purple-300 transition-all duration-300"
              />
              
              {/* Category 3: Transport 15% */}
              <circle 
                cx="18" cy="18" r="15.915" 
                fill="none" 
                stroke="#34d399" 
                strokeWidth="4" 
                strokeDasharray="15 100" 
                strokeDashoffset="-60"
                className="hover:stroke-emerald-400 transition-all duration-300"
              />
              
              {/* Category 4: Entertainment 15% */}
              <circle 
                cx="18" cy="18" r="15.915" 
                fill="none" 
                stroke="#38bdf8" 
                strokeWidth="4" 
                strokeDasharray="15 100" 
                strokeDashoffset="-75"
                className="hover:stroke-sky-400 transition-all duration-300"
              />
              
              {/* Category 5: Misc 10% */}
              <circle 
                cx="18" cy="18" r="15.915" 
                fill="none" 
                stroke="#f472b6" 
                strokeWidth="4" 
                strokeDasharray="10 100" 
                strokeDashoffset="-90"
                className="hover:stroke-pink-400 transition-all duration-300"
              />
            </svg>

            {/* Middle values projection */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <span className="text-xl font-bold font-mono">
                {formatValue(stats.spend).split('.')[0]}
              </span>
              <span className="text-[10px] uppercase text-white/40 tracking-widest font-mono">
                Total
              </span>
            </div>
          </div>

          {/* Breakdown legend list */}
          <div className="mt-auto flex flex-col gap-2 text-xs text-white/60">
            <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#818cf8]" />
                <span>Housing</span>
              </div>
              <span className="font-mono text-white font-medium">40%</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#c084fc]" />
                <span>Food & Dining</span>
              </div>
              <span className="font-mono text-white font-medium">20%</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#34d399]" />
                <span>Transport</span>
              </div>
              <span className="font-mono text-white font-medium">15%</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
                <span>Entertainment</span>
              </div>
              <span className="font-mono text-white font-medium">15%</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all duration-200">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#f472b6]" />
                <span>Misc Operations</span>
              </div>
              <span className="font-mono text-white font-medium">10%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Transaction Ledger Table */}
      <div className="glass rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-5 pb-2 border-b border-white/10">
          <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <span>Live Transaction Ledger</span>
            <span className="px-2 py-0.5 bg-white/5 text-[#c084fc] border border-white/10 text-xs font-mono rounded-full font-bold">
              {transactions.length} Actual
            </span>
          </h2>
          <button 
            onClick={onNavigateToTx}
            className="text-xs font-bold text-[#c084fc] hover:text-[#c084fc]/80 hover:underline cursor-pointer"
          >
            View All
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/50 text-[11px] uppercase tracking-wider font-mono bg-white/5">
                <th className="py-3 px-4 font-semibold">Merchant</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Method</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-white/5 text-white/80">
              {transactions.map((tx) => {
                const isIncome = tx.amount > 0;
                return (
                  <tr 
                    key={tx.id} 
                    className="border-b border-white/5 hover:bg-white/[0.03] transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <div className={`w-8 h-8 rounded font-mono font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                        isIncome 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-white/5 text-white/70 border border-white/10'
                      }`}>
                        {tx.logoText}
                      </div>
                      <span className="font-bold">{tx.merchant}</span>
                    </td>
                    <td className="py-3.5 px-4 text-white/50 text-xs font-mono">{tx.date}</td>
                    <td className="py-3.5 px-4 text-white/50 text-xs">{tx.category}</td>
                    <td className="py-3.5 px-4 text-white/50 text-xs font-mono">{tx.method}</td>
                    <td className={`py-3.5 px-4 text-right font-mono font-bold ${
                      isIncome ? 'text-emerald-400' : 'text-white'
                    }`}>
                      {isIncome ? '+' : '-'}{formatValue(Math.abs(tx.amount))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
