import React, { useState } from 'react';
import { WealthGoal } from '../types.ts';
import { 
  PiggyBank, 
  Plane, 
  Home, 
  MoreVertical, 
  CheckCircle2, 
  Award, 
  X,
  TrendingUp,
  ArrowRightLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GoalsViewProps {
  goals: WealthGoal[];
  onTransferFunds: (goalId: string, amount: number) => void;
  onModifyGoalTarget: (goalId: string, targetAmount: number) => void;
}

export default function GoalsView({ goals, onTransferFunds, onModifyGoalTarget }: GoalsViewProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'achieved'>('active');
  const [selectedGoalForTransfer, setSelectedGoalForTransfer] = useState<WealthGoal | null>(null);
  const [transferAmount, setTransferAmount] = useState('');
  
  const [selectedGoalForEdit, setSelectedGoalForEdit] = useState<WealthGoal | null>(null);
  const [editTargetAmount, setEditTargetAmount] = useState('');

  // Preloaded Achieved Milestones
  const preloadedMilestones = [
    { id: 'ms-1', name: 'Purchase Laptop', date: 'Jan 2023', amt: 2200 },
    { id: 'ms-2', name: 'Clear Credit Card Debts', date: 'Mar 2023', amt: 5000 },
    { id: 'ms-3', name: 'Investments Kick-Off', date: 'Jul 2023', amt: 12000 },
  ];

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalForTransfer) return;
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please specify a valid transfer amount.");
      return;
    }
    onTransferFunds(selectedGoalForTransfer.id, amount);
    setSelectedGoalForTransfer(null);
    setTransferAmount('');
  };

  const handleEditTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalForEdit) return;
    const amount = parseFloat(editTargetAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please specify a valid target amount.");
      return;
    }
    onModifyGoalTarget(selectedGoalForEdit.id, amount);
    setSelectedGoalForEdit(null);
    setEditTargetAmount('');
  };

  // Helper mapping icon key string to lucide component
  const renderGoalIcon = (iconName: string) => {
    switch (iconName) {
      case 'PiggyBank': return <PiggyBank className="w-5 h-5 text-secondary" />;
      case 'Navigation': return <Plane className="w-5 h-5 text-rose-300" />;
      case 'Home': return <Home className="w-5 h-5 text-[#c084fc]" />;
      default: return <PiggyBank className="w-5 h-5 text-secondary" />;
    }
  };

  const statusColors = (status: string) => {
    switch (status) {
      case 'On Track': return 'text-secondary';
      case 'Needs Attention': return 'text-rose-400';
      case 'Steady Progress': return 'text-teal-400';
      default: return 'text-white';
    }
  };

  const progressBarColors = (status: string) => {
    switch (status) {
      case 'On Track': return 'bg-secondary shadow-[0_0_8px_rgba(192,132,252,0.4)]';
      case 'Needs Attention': return 'bg-rose-450 shadow-[0_0_8px_rgba(251,113,133,0.4)]';
      case 'Steady Progress': return 'bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.4)]';
      default: return 'bg-secondary';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col gap-6"
    >
      {/* Tab Switch Headers */}
      <div className="flex flex-col gap-2 border-b border-white/10 pb-0">
        <h1 className="text-2xl font-bold tracking-tight text-white mb-4">Wealth Goals Tracker</h1>
        <div className="flex gap-8">
          <button 
            onClick={() => setActiveTab('active')}
            className={`font-semibold text-xs uppercase tracking-widest pb-3 px-1 transition-all flex items-center gap-1.5 cursor-pointer relative ${
              activeTab === 'active' 
                ? 'text-white' 
                : 'text-white/40 hover:text-white'
            }`}
          >
            <span>Active Goals (3)</span>
            {activeTab === 'active' && (
              <motion.div layoutId="tabLine" className="absolute bottom-0 left-0 w-full h-[2px] bg-white" />
            )}
          </button>
          
          <button 
            onClick={() => setActiveTab('achieved')}
            className={`font-semibold text-xs uppercase tracking-widest pb-3 px-1 transition-all flex items-center gap-1.5 cursor-pointer relative ${
              activeTab === 'achieved' 
                ? 'text-white' 
                : 'text-white/40 hover:text-white'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Achieved Milestones ({preloadedMilestones.length})</span>
            {activeTab === 'achieved' && (
              <motion.div layoutId="tabLine" className="absolute bottom-0 left-0 w-full h-[2px] bg-white" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'active' ? (
        /* Grid Bento cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((gl) => {
            const progressRatio = gl.current / gl.target;
            const progressPercentage = Math.min(100, Math.round(progressRatio * 100));

            return (
              <div 
                key={gl.id}
                className="glass rounded-2xl p-6 flex flex-col gap-6 shadow-xl"
              >
                {/* Card Top */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                      {renderGoalIcon(gl.icon)}
                    </div>
                    <h3 className="font-bold text-white font-sans text-sm">{gl.name}</h3>
                  </div>
                  <button className="text-white/40 hover:text-white cursor-pointer select-none">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Details */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Current Balance</span>
                      <span className="text-2xl font-bold tracking-tight text-white font-mono">
                        ${gl.current.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-white/40 font-mono">
                      of ${gl.target.toLocaleString()}
                    </div>
                  </div>

                  {/* Progressive bar container */}
                  <div className="w-full bg-white/5 rounded-full h-2 mt-2 border border-white/5 overflow-hidden">
                    <div 
                      className={`h-2 rounded-full transition-all duration-1000 ${progressBarColors(gl.status)}`}
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>

                  <div className="flex justify-between mt-1 select-none">
                    <span className={`text-[10px] font-bold font-mono tracking-wide ${statusColors(gl.status)}`}>
                      {gl.status}
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      {progressPercentage}% Complete
                    </span>
                  </div>
                </div>

                {/* Card Actions Bottom */}
                <div className="mt-auto pt-4 border-t border-white/10 flex gap-3">
                  <button 
                    onClick={() => {
                      setSelectedGoalForEdit(gl);
                      setEditTargetAmount(gl.target.toString());
                    }}
                    className="flex-1 border border-white/10 hover:border-white text-white font-mono hover:bg-white/5 py-2 rounded-xl text-xs leading-none transition-all cursor-pointer"
                  >
                    Modify Goal
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedGoalForTransfer(gl);
                      setTransferAmount('500');
                    }}
                    className="flex-1 bg-white hover:bg-slate-100 text-slate-955 font-bold py-2 rounded-xl text-xs leading-none transition-all cursor-pointer shadow-lg shadow-white/5 text-slate-950"
                  >
                    Transfer Funds
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Achieved milestones cards list */
        <div className="flex flex-col gap-3">
          {preloadedMilestones.map((ms) => (
            <div 
              key={ms.id}
              className="bg-[#c084fc]/5 border border-[#c084fc]/20 hover:border-[#c084fc]/40 p-5 rounded-2xl flex items-center justify-between shadow-inner transition-colors backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#c084fc]/15 border border-[#c084fc]/20 flex items-center justify-center text-secondary">
                  <CheckCircle2 className="w-5 h-5 shadow" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">{ms.name}</h4>
                  <p className="text-[10px] text-white/40 font-mono mt-0.5">Assembled on {ms.date}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-[#c084fc] font-mono">+${ms.amt.toLocaleString()}</span>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono mt-0.5">Capital Secured</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL 1: TRANSFER FUNDS OVERLAY */}
      {selectedGoalForTransfer && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-sm relative shadow-2xl">
            <button 
              onClick={() => setSelectedGoalForTransfer(null)}
              className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-md font-bold text-white mb-2 flex items-center gap-1.5">
              <ArrowRightLeft className="w-5 h-5 text-[#c084fc]" />
              <span>Capital Transfer Sweep</span>
            </h2>
            <p className="text-xs text-white/55 mb-4 leading-relaxed">
              Sweep liquidity assets from your Checking Ledger into direct target savings card for <strong>{selectedGoalForTransfer.name}</strong>.
            </p>
            <form onSubmit={handleTransfer} className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Transfer Amount ($)</label>
                <input 
                  type="number" 
                  required
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#c084fc] focus:bg-white/10"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-white/5"
              >
                Execute Capital Sweep
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT GOAL TARGET OVERLAY */}
      {selectedGoalForEdit && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-sm relative shadow-2xl">
            <button 
              onClick={() => setSelectedGoalForEdit(null)}
              className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-md font-bold text-white mb-2 flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-secondary animate-pulse" />
              <span>Configure Target Cap</span>
            </h2>
            <p className="text-xs text-white/55 mb-4 leading-relaxed">
              Adjust saving objective ceiling targets for <strong>{selectedGoalForEdit.name}</strong>.
            </p>
            <form onSubmit={handleEditTarget} className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Target Threshold ($)</label>
                <input 
                  type="number" 
                  required
                  value={editTargetAmount}
                  onChange={(e) => setEditTargetAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-white/5"
              >
                Save Target Threshold
              </button>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
