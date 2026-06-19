import React, { useState, useRef, useEffect } from 'react';
import { Budget, Message, Transaction } from '../types.ts';
import { 
  Bot, 
  Send, 
  AlertTriangle, 
  Sparkles, 
  Plus, 
  ShoppingCart, 
  Film, 
  Home, 
  Terminal, 
  CheckCircle2, 
  X,
  PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BudgetsViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  onAddBudget: (newBg: Omit<Budget, 'id' | 'spent'>) => void;
  onOptimizeSweep: () => void;
  onModifyBudgetCap: (id: string, amount: number) => void;
}

export default function BudgetsView({ 
  budgets, 
  transactions, 
  onAddBudget, 
  onOptimizeSweep,
  onModifyBudgetCap
}: BudgetsViewProps) {
  // Chat States
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Custom Budget Create Trigger States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBgName, setNewBgName] = useState('');
  const [newBgCap, setNewBgCap] = useState('');
  const [newBgType, setNewBgType] = useState('Essential');
  const [newBgIcon, setNewBgIcon] = useState('ShoppingCart');

  // Modify Budget States
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [editingAmount, setEditingAmount] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load preset chat messages from user image
  useEffect(() => {
    setMessages([
      {
        id: 'msg-seed-1',
        sender: 'ai',
        text: `**Status Report: Apex Real-Time Intel**
Hello premium client, I am your money coach. Here are two critical insights I extracted from your account ledger:
- 🚨 **Subscription Anomaly**: Your cloud service variable broke standard variance targets by 12%.
- 💡 **Capital Sweep**: Moving your unallocated cash to the Vault yields $12/month.
How can I assist you with your active budget caps?`,
        timestamp: 'Just now'
      }
    ]);
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Handle Query Submission to Gemini API backend
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          context: {
            budgets,
            activeTransactionsCount: transactions.length,
            netWorthSummary: 124500.00
          }
        })
      });

      const data = await response.json();
      
      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: data.text || "Apex System offline. Adjusting Entertainment budget caps by 15% immediately is recommended to preserve cash reserves.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      // Fallback message
      setMessages(prev => [...prev, {
        id: `msg-err-${Date.now()}`,
        sender: 'ai',
        text: "My offline engine advises moving excess unallocated funds into your high-yield Emergency Fund vault today to earn returns securely.",
        timestamp: 'Now'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Helper mapping icon key to Lucide Component
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'ShoppingCart': return <ShoppingCart className="w-5 h-5" />;
      case 'Film': return <Film className="w-5 h-5" />;
      case 'Home': return <Home className="w-5 h-5" />;
      default: return <ShoppingCart className="w-5 h-5" />;
    }
  };

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const capNum = parseFloat(newBgCap);
    if (!newBgName || isNaN(capNum) || capNum <= 0) {
      alert("Please provide valid budget name and cap limits.");
      return;
    }
    onAddBudget({
      name: newBgName,
      cap: capNum,
      type: newBgType,
      icon: newBgIcon
    });
    setNewBgName('');
    setNewBgCap('');
    setShowCreateModal(false);
  };

  const startEditBudget = (bg: Budget) => {
    setEditingBudgetId(bg.id);
    setEditingAmount(bg.cap.toString());
  };

  const saveBudgetEdit = () => {
    const amt = parseFloat(editingAmount);
    if (isNaN(amt) || amt <= 0) {
      alert("Invalid target amount.");
      return;
    }
    onModifyBudgetCap(editingBudgetId!, amt);
    setEditingBudgetId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Left Column: Monthly Budget Config */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Monthly Budget Caps
          </h1>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-white/5 border border-white/10 hover:bg-secondary hover:text-slate-950 hover:border-transparent text-white transition-all px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Budget</span>
          </button>
        </div>

        {/* Budgets List */}
        <div className="flex flex-col gap-4">
          {budgets.map((bg) => {
            const percentage = Math.min(100, Math.round((bg.spent / bg.cap) * 100));
            const isWarning = percentage >= 90;
            const isFulfilled = percentage === 100;

            return (
              <div 
                key={bg.id}
                className={`p-6 rounded-2xl border relative overflow-hidden transition-all duration-350 ${
                  isWarning 
                    ? 'bg-rose-950/20 border-rose-500/30' 
                    : isFulfilled
                    ? 'bg-white/[0.01] border-white/5 opacity-80 hover:opacity-100'
                    : 'glass shadow-xl'
                }`}
              >
                {/* Visual Alert Pulse Backing for warn budget state */}
                {isWarning && (
                  <div className="absolute inset-0 bg-rose-500/[0.03] animate-pulse pointer-events-none" />
                )}

                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isWarning 
                        ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' 
                        : 'bg-white/5 text-secondary border border-white/10'
                    }`}>
                      {renderIcon(bg.icon)}
                    </div>
                    <div>
                      <h3 className="font-bold text-white font-sans text-sm">{bg.name}</h3>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-mono">
                        {bg.type}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    {editingBudgetId === bg.id ? (
                      <div className="flex items-center gap-1">
                        <input 
                          type="number" 
                          value={editingAmount}
                          onChange={(e) => setEditingAmount(e.target.value)}
                          className="w-16 bg-[#020617] border border-white/20 rounded-lg text-white text-xs px-1 y-0.5 font-mono"
                        />
                        <button 
                          onClick={saveBudgetEdit}
                          className="bg-secondary text-slate-950 text-[10px] px-2 py-0.5 rounded-lg font-bold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className={`text-sm font-bold font-mono ${isWarning ? 'text-rose-400' : 'text-white'}`}>
                        ${bg.spent} <span className="text-xs text-white/50 font-normal">/ ${bg.cap}</span>
                      </div>
                    )}
                    
                    <div className="mt-1 flex items-center justify-end gap-1 select-none">
                      {isWarning ? (
                        <span className="text-[10px] text-rose-400 font-bold font-mono flex items-center gap-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {percentage}% Consumed
                        </span>
                      ) : isFulfilled ? (
                        <span className="text-[10px] text-white/40 font-mono flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          100% Fulfilled
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-450 font-mono text-emerald-400">
                          {percentage}% Consumed
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress bar container */}
                <div className="w-full h-2 bg-white/5 border border-white/5 rounded-full overflow-hidden relative z-10">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      isWarning ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : isFulfilled ? 'bg-white/20' : 'bg-secondary shadow-[0_0_8px_#c084fc]'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                {/* Quick utility to modify inline */}
                {editingBudgetId !== bg.id && (
                  <button 
                    onClick={() => startEditBudget(bg)}
                    className="text-[10px] text-white/40 hover:text-white mt-3 underline float-right relative z-10 transition-colors"
                  >
                    Adjust Cap
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: AI Money Coach */}
      <div className="glass rounded-2xl p-6 flex flex-col h-[650px] shadow-2xl">
        {/* Coach Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4">
          <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-secondary relative shadow-lg">
            <Bot className="w-6 h-6" />
            <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#020617] shadow-[0_0_6px_#34d399]" />
          </div>
          <div>
            <h2 className="text-md font-bold text-white font-sans flex items-center gap-1.5">
              <span>Apex AI Money Coach</span>
              <span className="text-[10px] bg-secondary/10 border border-secondary/20 text-secondary px-2.5 py-0.5 rounded-full font-mono">Real-Time Intel</span>
            </h2>
            <p className="text-[11px] text-white/55">Real-time digital financial intelligence</p>
          </div>
        </div>

        {/* Diagnostic Insights Scroll Area */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-1">
          {/* Preset 1: Subscription Anomaly detected */}
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 flex-shrink-0 mt-0.5 animate-pulse">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="bg-rose-500/[0.02] border border-rose-500/20 rounded-2xl p-4 flex-1">
              <h4 className="font-bold text-rose-300 text-sm mb-1.5 flex items-center gap-1">
                Subscription Anomaly Detected
              </h4>
              <p className="text-xs text-white/75 leading-relaxed mb-3">
                Your monthly billing for <strong>Cloud Services</strong> has increased by <span className="text-rose-400 font-bold">12%</span> compared to last month. This breaks your system alert criteria restricting variance to 5%.
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => alert("Initiating deep invoice scan of premium cloud services...")}
                  className="bg-white/5 border border-white/10 hover:bg-rose-500/20 text-white text-[10px] font-mono px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                >
                  Review Invoice
                </button>
              </div>
            </div>
          </div>

          {/* Preset 2: Idle Sweep Optimization */}
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="bg-emerald-500/[0.02] border border-emerald-500/20 rounded-2xl p-4 flex-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[#c084fc]/5 to-transparent pointer-events-none" />
              <h4 className="font-bold text-emerald-300 text-sm mb-1.5">
                Idle Capital Optimization
              </h4>
              <p className="text-xs text-white/75 leading-relaxed mb-4">
                You hold <strong>$3,500</strong> in checking assets. Sweeping this unallocated surplus into your High-Yield Vault (currently at 4.2% APY) immediately secures an extra estimated $12/month in passive yield.
              </p>
              <button 
                onClick={onOptimizeSweep}
                className="bg-white hover:bg-slate-150 text-slate-950 font-bold text-xs py-2 rounded-xl active:scale-95 transition-all text-center flex items-center justify-center gap-1.5 w-full cursor-pointer shadow-md shadow-white/5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#c084fc]" />
                <span>Optimize Now</span>
              </button>
            </div>
          </div>

          {/* Messages Flow */}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-secondary flex-shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div className={`p-4 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                msg.sender === 'user' 
                  ? 'bg-white/10 border border-white/10 text-white rounded-tr-none font-medium' 
                  : 'glass text-slate-100'
              }`}>
                {msg.text.split('\n').map((para, i) => (
                  <p key={i} className="mb-1.5 last:mb-0">{para}</p>
                ))}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-secondary flex-shrink-0">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="p-4 glass rounded-2xl rounded-tl-none text-xs text-white/60">
                Analyzing dynamic transactions Ledger against active caps...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Dynamic Chat Form */}
        <form onSubmit={handleSendMessage} className="mt-4 pt-3 border-t border-white/10 flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI money coach what to balance..."
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/45 focus:outline-none focus:border-secondary focus:bg-white/10 transition-all font-sans"
          />
          <button
            type="submit"
            className="bg-white/5 border border-white/10 hover:border-secondary hover:text-secondary text-white p-2.5 rounded-xl transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* CREATE BUDGET DIALOG OVERLAY */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-sm relative shadow-2xl">
            <button 
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-md font-bold text-white mb-4 flex items-center gap-1.5">
              <PlusCircle className="w-5 h-5 text-secondary animate-pulse" />
              <span>Create Custom Budget Cap</span>
            </h2>
            <form onSubmit={handleCreateBudget} className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Budget Name</label>
                <input 
                  type="text" 
                  required
                  value={newBgName}
                  onChange={(e) => setNewBgName(e.target.value)}
                  placeholder="e.g. Dining Out, Memberships"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Monthly Budget Limit ($)</label>
                <input 
                  type="number" 
                  required
                  value={newBgCap}
                  onChange={(e) => setNewBgCap(e.target.value)}
                  placeholder="e.g. 300"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Allocation Style</label>
                <select 
                  value={newBgType}
                  onChange={(e) => setNewBgType(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 cursor-pointer"
                >
                  <option value="Essential">Essential Cost</option>
                  <option value="Discretionary">Discretionary Activity</option>
                  <option value="Fixed Cost">Fixed Operations</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-white/40 uppercase tracking-widest mb-1.5 font-mono">Visual Category Icon</label>
                <select 
                  value={newBgIcon}
                  onChange={(e) => setNewBgIcon(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10 cursor-pointer"
                >
                  <option value="ShoppingCart">Shopping Cart</option>
                  <option value="Film">Movie Roll</option>
                  <option value="Home">Home & Rent</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-all font-sans cursor-pointer mt-2"
              >
                Assemble Budget Cap
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
