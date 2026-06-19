import React, { useState, useMemo } from 'react';
import { AreaChart, TrendingUp, DollarSign, Percent, Calendar, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function AnalyticsView() {
  const [startingPrincipal, setStartingPrincipal] = useState(124500); // starts at net worth
  const [monthlyContribution, setMonthlyContribution] = useState(1500);
  const [annualApy, setAnnualApy] = useState(6.5);
  const [yearsRange, setYearsRange] = useState(15);

  // Compounding Calculations
  const projectionData = useMemo(() => {
    let data = [];
    const monthlyRate = (annualApy / 100) / 12;
    let balance = startingPrincipal;
    let totalContributed = startingPrincipal;

    for (let yr = 0; yr <= yearsRange; yr++) {
      if (yr > 0) {
        for (let m = 0; m < 12; m++) {
          balance = (balance + monthlyContribution) * (1 + monthlyRate);
          totalContributed += monthlyContribution;
        }
      }

      data.push({
        year: `Yr ${yr}`,
        total: Math.round(balance),
        contributed: Math.round(totalContributed),
        interest: Math.round(Math.max(0, balance - totalContributed)),
      });
    }

    return data;
  }, [startingPrincipal, monthlyContribution, annualApy, yearsRange]);

  const stats = useMemo(() => {
    const finalYear = projectionData[projectionData.length - 1];
    return {
      endingBalance: finalYear ? finalYear.total : 0,
      totalInterest: finalYear ? finalYear.interest : 0,
      totalContributed: finalYear ? finalYear.contributed : 0,
    };
  }, [projectionData]);

  // Format currency helper
  const formatValue = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col gap-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">AI Wealth Projection & Analytics</h1>
        <p className="text-xs text-[#c2c6d6] font-mono mt-0.5">Asset modeling based on predictive compounding factors</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Sliders Workspace Panel */}
        <div className="glass rounded-2xl p-6 shadow-xl flex flex-col gap-5">
          <h2 className="text-sm font-bold text-white uppercase font-mono tracking-widest pb-2 border-b border-white/10">
            Projection Inputs
          </h2>

          {/* Input: Starting Principal */}
          <div>
            <div className="flex justify-between text-xs text-white/40 mb-2 font-mono">
              <span className="flex items-center gap-1">Starting Principal</span>
              <span className="text-white font-bold">{formatValue(startingPrincipal)}</span>
            </div>
            <input 
              type="range"
              min="10000"
              max="500000"
              step="5000"
              value={startingPrincipal}
              onChange={(e) => setStartingPrincipal(Number(e.target.value))}
              className="w-full accent-secondary bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Input: Monthly Savings */}
          <div>
            <div className="flex justify-between text-xs text-white/40 mb-2 font-mono">
              <span>Monthly Contributions</span>
              <span className="text-secondary font-bold">{formatValue(monthlyContribution)}/mo</span>
            </div>
            <input 
              type="range"
              min="0"
              max="10000"
              step="100"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(Number(e.target.value))}
              className="w-full accent-secondary bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Input: Compound Interest APY */}
          <div>
            <div className="flex justify-between text-xs text-white/40 mb-2 font-mono">
              <span>Expected Annual Yield APY</span>
              <span className="text-rose-300 font-bold">{annualApy}% APY</span>
            </div>
            <input 
              type="range"
              min="1"
              max="15"
              step="0.1"
              value={annualApy}
              onChange={(e) => setAnnualApy(Number(e.target.value))}
              className="w-full accent-rose-450 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Input: Years Range */}
          <div>
            <div className="flex justify-between text-xs text-white/40 mb-2 font-mono">
              <span>Time Horizon (Years)</span>
              <span className="text-white font-bold">{yearsRange} Years</span>
            </div>
            <input 
              type="range"
              min="5"
              max="40"
              step="1"
              value={yearsRange}
              onChange={(e) => setYearsRange(Number(e.target.value))}
              className="w-full accent-[#c084fc] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Projection Graphics & Dynamic Summary Panel */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Compound Growth Visualization */}
          <div className="glass rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <h2 className="text-sm font-bold text-white mb-6 uppercase font-mono tracking-widest pb-2 border-b border-white/10 flex items-center gap-2">
              <AreaChart className="w-4 h-4 text-secondary" />
              <span>Yield Compounding Visual Curve</span>
            </h2>

            {/* Custom SVG Growth Graph bars projection */}
            <div className="h-60 relative w-full flex items-end justify-between gap-1.5 mt-4 select-none">
              {projectionData.map((d, index) => {
                const maxVal = projectionData[projectionData.length - 1]?.total || 1;
                // Scale height to percentage
                const topPct = (d.total / maxVal) * 80; // keep some top margin space
                const capPct = (d.contributed / maxVal) * 80;

                return (
                  <div key={d.year} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                    
                    {/* Tooltip on Hover */}
                    <div className="absolute bottom-full mb-2 bg-slate-950 border border-white/10 p-3 rounded-xl text-[10px] font-mono leading-relaxed whitespace-nowrap opacity-0 group-hover:opacity-100 shadow-2xl transition-all pointer-events-none z-30">
                      <p className="text-white/40 uppercase tracking-widest font-bold mb-1">{d.year}</p>
                      <p className="text-white">Principal: {formatValue(d.contributed)}</p>
                      <p className="text-secondary font-bold">Interest: {formatValue(d.interest)}</p>
                      <p className="border-t border-white/10 pt-1 text-[#c084fc] text-xs font-bold">
                        Total: {formatValue(d.total)}
                      </p>
                    </div>

                    {/* Stacked Growth bar */}
                    <div className="w-full relative rounded-t-lg overflow-hidden flex flex-col justify-end" style={{ height: `${topPct}%` }}>
                      {/* Interest Top segment */}
                      <div className="w-full bg-secondary bg-gradient-to-t from-secondary/80 to-secondary group-hover:opacity-100 flex-1 transition-all" />
                      {/* Principal Base Segment */}
                      <div className="w-full bg-white/10 group-hover:bg-white/20 border-t border-white/10 transition-all" style={{ height: `${(d.contributed / d.total) * 100}%` }} />
                    </div>

                    {/* Step label */}
                    <span className="text-[9px] text-white/40 font-mono mt-2 scale-90 origin-top">
                      {index % 3 === 0 ? d.year : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Color block legends */}
            <div className="flex gap-4 justify-center text-[10px] text-white/40 mt-4 select-none">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-white/20" />
                <span>Base Invested principal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-secondary" />
                <span>Accumulated Compound Yield</span>
              </div>
            </div>
          </div>

          {/* Dynamic Financial Numbers summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass rounded-xl p-4 font-mono shadow-md">
              <span className="text-[10px] uppercase text-white/40 tracking-widest block mb-1">Ending Wealth</span>
              <p className="text-xl font-bold text-white">{formatValue(stats.endingBalance)}</p>
            </div>
            <div className="glass rounded-xl p-4 font-mono shadow-md">
              <span className="text-[10px] uppercase text-white/40 tracking-widest block mb-1">Yield Returns</span>
              <p className="text-xl font-bold text-secondary">{formatValue(stats.totalInterest)}</p>
            </div>
            <div className="glass rounded-xl p-4 font-mono shadow-md">
              <span className="text-[10px] uppercase text-white/40 tracking-widest block mb-1">Deposits Added</span>
              <p className="text-xl font-bold text-white/60">{formatValue(stats.totalContributed)}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
