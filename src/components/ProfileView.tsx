/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { User, LogOut, ShieldCheck, Database, Cloud, WifiOff } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface ProfileViewProps {
  user: FirebaseUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  t: any;
}

export default function ProfileView({ user, onSignIn, onSignOut, t }: ProfileViewProps) {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white/[0.01] border border-white/5 rounded-[3rem] overflow-hidden p-10 sm:p-16 shadow-2xl">
        <div className="flex flex-col items-center text-center space-y-8">
          <div className="relative">
            <div className="w-28 h-28 rounded-full border border-kitchen-accent/20 p-2 bg-black">
              {user ? (
                <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-full h-full rounded-full object-cover grayscale-[30%] hover:grayscale-0 transition-all" />
              ) : (
                <div className="w-full h-full rounded-full bg-white/5 flex items-center justify-center">
                  <User className="w-12 h-12 text-slate-700" />
                </div>
              )}
            </div>
            {user && (
              <div className="absolute -bottom-1 -right-1 bg-kitchen-accent rounded-full p-2 border-4 border-kitchen-bg shadow-xl">
                <ShieldCheck className="w-4 h-4 text-black" />
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-2xl font-mono font-bold text-white uppercase tracking-[0.3em]">
              {user?.displayName || t.profile_manifest}
            </h3>
            <p className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.4em] font-bold">
              {user?.email || 'LOCAL_ARCHIVE_MODE'}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 pt-6">
            {user ? (
              <button
                onClick={onSignOut}
                className="flex items-center gap-3 px-8 py-4 bg-rose-500/5 border border-rose-500/10 rounded-[2rem] text-rose-500/80 font-mono text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-rose-500 hover:text-black transition-all"
              >
                <LogOut className="w-4 h-4" />
                {t.sign_out}
              </button>
            ) : (
              <button
                onClick={onSignIn}
                className="flex items-center gap-3 px-10 py-5 bg-kitchen-accent/10 border border-kitchen-accent/20 rounded-[2.5rem] text-kitchen-accent font-mono text-[10px] font-bold uppercase tracking-[0.5em] hover:bg-kitchen-accent hover:text-black hover:shadow-[0_0_30px_rgba(163,177,138,0.3)] transition-all"
              >
                <Cloud className="w-4 h-4" />
                {t.sign_in}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className={`p-8 rounded-[2.5rem] border transition-all ${user ? 'bg-kitchen-accent/5 border-kitchen-accent/10' : 'bg-white/5 border-white/5'}`}>
          <div className="flex items-center gap-4 mb-4">
            {user ? <Cloud className="w-4 h-4 text-kitchen-accent" /> : <WifiOff className="w-4 h-4 text-slate-700" />}
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.3em]">
              {user ? t.sync_status : t.offline_mode}
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-700 leading-relaxed uppercase tracking-[0.2em] italic">
            {user 
              ? 'Bi-directional synchronization established with primary heritage cluster. All modifications persistent.' 
              : 'Protocol currently running on localized cache. Data preservation risk identified.'}
          </p>
        </div>

        <div className="p-8 bg-black border border-white/5 rounded-[2.5rem]">
          <div className="flex items-center gap-4 mb-4">
            <Database className="w-4 h-4 text-kitchen-secondary/40" />
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-[0.3em]">
              Data_Residency
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-700 leading-relaxed uppercase tracking-[0.2em] italic">
            Europe-West2 Secure Studio Node. All heritage data is encrypted and persistent.
          </p>
        </div>
      </div>
    </div>
  );
}
