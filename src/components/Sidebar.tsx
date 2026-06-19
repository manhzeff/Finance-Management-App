import React from 'react';
import { 
  Hexagon, 
  LayoutDashboard, 
  ListTodo, 
  Wallet, 
  TrendingUp, 
  Cpu, 
  Settings, 
  LogOut, 
  Plus 
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  onNewTransaction: () => void;
}

export default function Sidebar({ currentView, onViewChange, onNewTransaction }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', name: 'Transaction Ledger', icon: ListTodo },
    { id: 'budgets', name: 'Budgets & Rules', icon: Wallet },
    { id: 'goals', name: 'Wealth Goals', icon: TrendingUp },
    { id: 'analytics', name: 'AI Analytics', icon: Cpu },
  ];

  return (
    <nav className="w-[260px] h-screen fixed left-0 top-0 border-r border-white/10 bg-[#020617]/40 backdrop-blur-xl flex flex-col py-6 z-50 overflow-y-auto">
      {/* Brand Header */}
      <div className="px-6 mb-8">
        <div className="text-2xl font-bold text-white flex items-center gap-3 font-sans tracking-tight">
          <div className="w-8 h-8 bg-gradient-to-tr from-[#818cf8] to-[#c084fc] rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-[0_0_15px_rgba(192,132,252,0.4)]">
            A
          </div>
          <span className="font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-450 bg-clip-text">ApexFinance</span>
        </div>
        <div className="text-white/40 text-[10px] mt-2 font-mono uppercase tracking-widest pl-1">
          Premium Account
        </div>
      </div>

      {/* Action Trigger - New Transaction */}
      <button 
        onClick={onNewTransaction}
        className="mx-6 mb-8 bg-white hover:bg-slate-100 active:scale-95 text-slate-955 font-bold text-sm py-2.5 rounded-full transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-white/5 text-slate-950"
      >
        <Plus className="w-4 h-4" />
        <span>New Transaction</span>
      </button>

      {/* View Navigation */}
      <div className="flex-1 flex flex-col gap-1">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`px-6 py-3 flex items-center gap-3 font-sans text-xs font-semibold uppercase tracking-widest transition-all duration-200 outline-none cursor-pointer border-r-2 ${
                isActive
                  ? 'text-white border-white bg-white/5'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.03] border-transparent'
              }`}
            >
              <IconComponent className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Footer Navigation */}
      <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-1">
        <button
          onClick={() => onViewChange('settings')}
          className={`px-6 py-3 flex items-center gap-3 font-sans text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer border-r-2 ${
            currentView === 'settings'
              ? 'text-white border-white bg-white/5'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.03] border-transparent'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </button>
        <button
          onClick={() => {
            if (confirm('Are you sure you want to sign out?')) {
              alert('Successfully signed out!');
            }
          }}
          className="px-6 py-3 flex items-center gap-3 font-sans text-xs font-semibold uppercase tracking-widest text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border-transparent cursor-pointer transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  );
}
