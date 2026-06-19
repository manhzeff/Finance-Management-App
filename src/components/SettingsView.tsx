import React, { useState } from 'react';
import { Settings, ShieldCheck, Mail, KeyRound, Bell, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function SettingsView() {
  const [profileName, setProfileName] = useState('John Doe');
  const [email, setEmail] = useState('john.doe@apexfinance.com');
  const [savedCompleted, setSavedCompleted] = useState(false);

  const handleHoldSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedCompleted(true);
    setTimeout(() => {
      setSavedCompleted(false);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="max-w-2xl mx-auto flex flex-col gap-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">System Settings</h1>
        <p className="text-xs text-[#c2c6d6] font-mono mt-0.5">Manage your Apex profile & API configurations</p>
      </div>

      <div className="glass rounded-2xl p-6 shadow-xl flex flex-col gap-6">
        <h2 className="text-sm font-semibold tracking-widest uppercase font-mono text-white/50 border-b border-white/10 pb-3">
          Account Profile
        </h2>

        <form onSubmit={handleHoldSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 font-mono mb-2">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-secondary focus:bg-white/10"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 font-mono mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                className="w-full bg-white/[0.02] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white/40 focus:outline-none cursor-not-allowed"
                disabled
              />
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-start gap-3">
            <KeyRound className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-white mb-1">Gemini AI Secure Credentials</h4>
              <p className="text-[11px] text-white/55 leading-relaxed">
                Your AI Money Coach integrates securely on the server-side proxy. The API key is loaded through standard system credentials and is safely hidden from client browsers to prevent leaks.
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="self-end bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs px-6 py-2.5 rounded-xl active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-white/5"
          >
            {savedCompleted ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Configuration Saved</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
