import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import DashboardView from './components/DashboardView.tsx';
import BudgetsView from './components/BudgetsView.tsx';
import GoalsView from './components/GoalsView.tsx';
import AnalyticsView from './components/AnalyticsView.tsx';
import SettingsView from './components/SettingsView.tsx';
import AddTransactionModal from './components/AddTransactionModal.tsx';
import TransactionLedgerView from './components/TransactionLedgerView.tsx';

import { Transaction, Budget, WealthGoal } from './types.ts';
import { 
  INITIAL_TRANSACTIONS, 
  INITIAL_BUDGETS, 
  INITIAL_GOALS 
} from './data.ts';

import { 
  Search, 
  Bell, 
  HelpCircle, 
  Settings, 
  AlertCircle,
  Menu,
  Sparkles,
  CheckCircle2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation State
  const [currentView, setCurrentView] = useState('dashboard');

  // Core Account States (Initialized with localStorage fallback or preset data)
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('apex_transactions');
    return local ? JSON.parse(local) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const local = localStorage.getItem('apex_budgets');
    return local ? JSON.parse(local) : INITIAL_BUDGETS;
  });

  const [goals, setGoals] = useState<WealthGoal[]>(() => {
    const local = localStorage.getItem('apex_goals');
    return local ? JSON.parse(local) : INITIAL_GOALS;
  });

  // Modal Triggers
  const [showAddTx, setShowAddTx] = useState(false);
  const [customBanner, setCustomBanner] = useState<{ text: string; type: 'success' | 'info' | 'warn' } | null>(null);

  // Sync state to localStorage to prevent data loss
  useEffect(() => {
    localStorage.setItem('apex_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('apex_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('apex_goals', JSON.stringify(goals));
  }, [goals]);

  // Toast banner trigger
  const triggerBanner = (text: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setCustomBanner({ text, type });
    setTimeout(() => {
      setCustomBanner(null);
    }, 4000);
  };

  // Add transaction ledger entry dynamically
  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'logoText' | 'date'>) => {
    // Generate acronym logo text
    const words = newTx.merchant.trim().split(/\s+/);
    const logoText = words.map(w => w[0]?.toUpperCase() || '').join('').substring(0, 2) || 'TX';

    const cleanTx: Transaction = {
      ...newTx,
      id: `user-tx-${Date.now()}`,
      logoText,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    };

    // Prepend new transaction 
    setTransactions(prev => [cleanTx, ...prev]);

    // If it is an expense, we can check if it relates to any active budget and adjust spent!
    const relatedBudget = budgets.find(b => b.name.toLowerCase().includes(newTx.category.toLowerCase()) || newTx.category.toLowerCase().includes(b.name.toLowerCase()));
    if (relatedBudget && newTx.amount < 0) {
      setBudgets(prev => prev.map(b => {
        if (b.id === relatedBudget.id) {
          const newSpent = b.spent + Math.abs(newTx.amount);
          // Alert if over limits or near cap
          if (newSpent >= b.cap) {
            triggerBanner(`Alert: You broke the budget cap for "${b.name}"!`, 'warn');
          } else if (newSpent >= b.cap * 0.9) {
            triggerBanner(`Warning: "${b.name}" is dangerously near its monthly cap!`, 'warn');
          }
          return { ...b, spent: Math.round(newSpent * 100) / 100 };
        }
        return b;
      }));
    }

    triggerBanner(`Transaction added for "${newTx.merchant}" successfully.`);
  };

  const handleDeleteTransaction = (id: string) => {
    const txToDelete = transactions.find(t => t.id === id);
    if (!txToDelete) return;

    if (confirm(`Purge transaction ledger item: "${txToDelete.merchant}"?`)) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      triggerBanner(`Removed "${txToDelete.merchant}" from records.`, 'info');
    }
  };

  // Sweep idle cash from liquid assets to savings goal cards
  const handleTransferFunds = (goalId: string, amount: number) => {
    setGoals(prev => prev.map(gl => {
      if (gl.id === goalId) {
        const newBal = gl.current + amount;
        
        // Status checks
        let newStatus = gl.status;
        const ratio = newBal / gl.target;
        if (ratio >= 1) {
          newStatus = 'On Track';
          triggerBanner(`Congratulations! Goal "${gl.name}" fully secured!`, 'success');
        } else if (ratio >= 0.6) {
          newStatus = 'On Track';
        } else {
          newStatus = 'Steady Progress';
        }

        return {
          ...gl,
          current: newBal,
          status: newStatus
        };
      }
      return gl;
    }));

    triggerBanner(`Assigned $${amount.toLocaleString()} assets to fund goal targets.`);
  };

  const handleModifyGoalTarget = (goalId: string, targetAmount: number) => {
    setGoals(prev => prev.map(gl => {
      if (gl.id === goalId) {
        return {
          ...gl,
          target: targetAmount
        };
      }
      return gl;
    }));
    triggerBanner(`Adjusted saving threshold goal to $${targetAmount.toLocaleString()}.`);
  };

  const handleAddBudget = (newBg: Omit<Budget, 'id' | 'spent'>) => {
    setBudgets(prev => [
      ...prev,
      {
        ...newBg,
        id: `bg-${Date.now()}`,
        spent: 0
      }
    ]);
    triggerBanner(`Registered new Monthly Budget Cap for "${newBg.name}".`);
  };

  const handleModifyBudgetCap = (id: string, amount: number) => {
     setBudgets(prev => prev.map(b => b.id === id ? { ...b, cap: amount } : b));
     triggerBanner(`Recalibrated budget allowance threshold.`);
  };

  // Sweep Optimize Now CTA click
  const handleOptimizeSweep = () => {
    // Sweep $3,500 checking cash surplus to Emergency Fund (gl-1)
    handleTransferFunds('gl-1', 3500);
    triggerBanner("Capital optimization completed: Swept $3,500 idle checking excess to High Yield Vault (4.2% APY).", "success");
  };

  // Render core views
  const renderPrimaryWorkspace = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView 
            transactions={transactions} 
            onNavigateToTx={() => setCurrentView('transactions')} 
          />
        );
      case 'transactions':
        return (
          <TransactionLedgerView 
            transactions={transactions} 
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'budgets':
        return (
          <BudgetsView 
            budgets={budgets} 
            transactions={transactions}
            onAddBudget={handleAddBudget} 
            onOptimizeSweep={handleOptimizeSweep}
            onModifyBudgetCap={handleModifyBudgetCap}
          />
        );
      case 'goals':
        return (
          <GoalsView 
            goals={goals} 
            onTransferFunds={handleTransferFunds}
            onModifyGoalTarget={handleModifyGoalTarget}
          />
        );
      case 'analytics':
        return <AnalyticsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return (
          <DashboardView 
            transactions={transactions} 
            onNavigateToTx={() => setCurrentView('transactions')} 
          />
        );
    }
  };

  return (
    <div className="bg-[#020617] text-[#f8fafc] font-sans min-h-screen antialiased flex selection:bg-[#c084fc]/30 selection:text-[#c084fc]">
      
      {/* Immersive radial glows matching Frosted Glass palette for rich background ambiance */}
      <div className="fixed inset-0 pointer-events-none select-none z-0" style={{
        background: 'radial-gradient(circle at 20% 30%, #312e81 0%, transparent 50%), radial-gradient(circle at 80% 70%, #701a75 0%, transparent 50%), #020617'
      }} />

      {/* Sidebar Controller */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onNewTransaction={() => setShowAddTx(true)} 
      />

      {/* Main Container Wrapper */}
      <div className="ml-[260px] flex-grow min-h-screen flex flex-col relative z-10">
        
        {/* Top Header App Bar */}
        <header className="h-16 px-6 glass sticky top-0 flex items-center justify-between z-40 rounded-none border-t-0 border-x-0">
          
          {/* Header Title path indicator based on navigation */}
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#94a3b8]">
            <span>Console</span>
            <span>/</span>
            <span className="text-secondary font-bold">{currentView}</span>
          </div>

          {/* Action Utilities Right */}
          <div className="flex items-center gap-4">
            
            {/* Search Indicator */}
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-3 text-white/50" />
              <input 
                type="text" 
                placeholder="Search transactions..."
                className="bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-1.5 text-xs text-slate-100 placeholder-white/40 w-56 focus:outline-none focus:border-secondary transition-all focus:bg-white/10"
                onFocus={() => {
                  if (currentView !== 'transactions') {
                    setCurrentView('transactions');
                  }
                }}
              />
            </div>

            {/* Utility Alerts bells/help */}
            <button 
              onClick={() => triggerBanner("All systems nominal. No pending budget alerts detected.", "success")}
              className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-secondary rounded-full shadow-[0_0_8px_#c084fc]" />
            </button>

            <button 
              onClick={() => triggerBanner("Need assistance? Try querying your questions inside the AI Money Coach tab directly!", "info")}
              className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-secondary cursor-pointer transition-all"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Custom high fidelity avatar matching user image metadata */}
            <div className="h-8 w-8 rounded-full border border-secondary/20 overflow-hidden shadow select-none cursor-pointer hover:border-secondary transition-all">
              <img 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBYhFCJmwzEksqkUCCJZUuGtfvgL8FohQ8J8t4XYexVj02WMKmrMD3pJHspVSC124pdp-OZQNARurAt_VxeBjY7LI7WV2__axD0WJZvqvSswtaR6PLNhdMUJ2At7uBqqn-j59UCAYwLNuDQvrN5_grVukBInbvQgZJz_2-1u5K9pmZjeTuWeRAhKp7Rw-5puB8nCkLso5u4o1WDQTxxrEhwLGV8UGSwNPMzLN3kQj0Pw-g_bQwu_OfpJOkfJh3_nCxlriPX_vvtAXA" 
                alt="Fintech user Avatar" 
                className="object-cover h-full w-full"
              />
            </div>
          </div>
        </header>

        {/* Global Floating Banner Toast */}
        <AnimatePresence>
          {customBanner && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-20 right-6 z-50 flex items-center gap-3 glass px-5 py-3.5 rounded-2xl shadow-2xl font-mono text-xs text-white"
            >
              <div className={`w-2.5 h-2.5 rounded-full ${
                customBanner.type === 'success' 
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' 
                  : customBanner.type === 'info'
                  ? 'bg-[#c084fc] shadow-[0_0_8px_#c084fc]'
                  : 'bg-rose-400 shadow-[0_0_8px_#fb7185] animate-pulse'
              }`} />
              <span>{customBanner.text}</span>
              <button 
                onClick={() => setCustomBanner(null)}
                className="text-[#94a3b8] hover:text-white ml-2 scale-90"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Canvas (Scrollable viewport) */}
        <main className="p-8 flex-grow overflow-y-auto">
          {renderPrimaryWorkspace()}
        </main>
      </div>

      {/* Global Add transaction ledger dialog overlay */}
      {showAddTx && (
        <AddTransactionModal 
          onClose={() => setShowAddTx(false)} 
          onAdd={handleAddTransaction} 
        />
      )}
    </div>
  );
}
