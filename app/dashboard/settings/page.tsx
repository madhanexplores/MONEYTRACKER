'use client';

import { useAuth } from '@/context/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { User as UserIcon, Mail, Shield, Bell, Zap, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

export default function Settings() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'users', user.uid);
        const snap = await getDoc(docRef);
        setProfile(snap.data());
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-10 pb-20">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">Settings</h1>
        <p className="text-zinc-500 mt-2 text-sm italic font-medium">Configure your personal hustle command center.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Profile Section */}
          <section className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[2px] opacity-40 text-white flex items-center gap-2">
               <UserIcon className="w-4 h-4" />
               Profile Information
            </h2>
            <div className="glass-panel space-y-8 p-8 border-white/5 bg-white/[0.02]">
               <div className="flex flex-col sm:flex-row items-center gap-8">
                  <div className="relative group">
                     <img 
                       src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}`} 
                       alt="Avatar" 
                       className="w-24 h-24 rounded-3xl border border-white/10 group-hover:border-accent/40 transition-all shadow-2xl"
                     />
                     <div className="absolute inset-0 bg-accent/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity blur-[10px] -z-10" />
                  </div>
                  <div className="space-y-1 text-center sm:text-left">
                     <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[2px] font-mono leading-none mb-2">Authenticated Operator</p>
                     <h3 className="text-2xl font-black text-white tracking-tight">{user?.displayName}</h3>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-white/5">
                  <div className="space-y-2">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[2px] font-mono">Registry Mail</p>
                    <div className="flex items-center gap-3 text-zinc-300 font-medium text-sm">
                       <Mail className="w-4 h-4 text-accent/40" />
                       <span>{user?.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[2px] font-mono">Operator ID</p>
                    <div className="flex items-center gap-3 text-zinc-500 font-mono text-[10px]">
                       <Shield className="w-4 h-4 text-accent/40" />
                       <span className="truncate opacity-60">{user?.uid}</span>
                    </div>
                  </div>
               </div>
            </div>
          </section>

          {/* Preferences */}
          <section className="space-y-6">
             <h2 className="text-sm font-black uppercase tracking-[2px] opacity-40 text-white flex items-center gap-2">
               <Bell className="w-4 h-4" />
               Notifications & Feed
            </h2>
            <div className="glass-panel divide-y divide-white/5 p-0 overflow-hidden border-white/5 bg-white/[0.02]">
               <SettingToggle title="Email Summaries" description="Get a weekly revenue & hustle digest." defaultChecked={true} />
               <SettingToggle title="Project Reminders" description="Notifications for upcoming deadlines." defaultChecked={true} />
               <SettingToggle title="Streak Alerts" description="Don't lose your gym or mind streak." defaultChecked={false} />
            </div>
          </section>
        </div>

        <div className="space-y-6">
           <div className="glass-panel space-y-6 border-accent/10 bg-accent/[0.02] p-8">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center accent-shadow">
                    <Zap className="w-6 h-6 text-zinc-950 fill-zinc-950" />
                 </div>
                 <div>
                    <h3 className="font-black text-white text-sm tracking-tight uppercase">Flow Pro</h3>
                    <p className="text-[10px] text-accent uppercase font-black tracking-widest leading-none mt-1">Open Beta Tier</p>
                 </div>
              </div>
              <p className="text-xs text-zinc-500 font-medium leading-[1.6]">
                You are currently using the FreelanceFlow Open Beta. All enterprise features are unlocked for high-performance operators.
              </p>
              <button className="w-full py-3.5 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[1px] rounded-xl hover:bg-white/10 transition-all text-white">
                View Account Metrics
              </button>
           </div>

           <button 
             onClick={() => logout()}
             className="group w-full py-4 bg-rose-500/5 border border-rose-500/10 text-rose-500 font-black uppercase tracking-[2px] text-[10px] rounded-xl flex items-center justify-center gap-3 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all shadow-[0_0_20px_rgba(244,63,94,0.05)]"
           >
             <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
             Terminate Session
           </button>
        </div>
      </div>
    </div>
  );
}

function SettingToggle({ title, description, defaultChecked }: { title: string, description: string, defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="p-8 flex items-center justify-between hover:bg-white/[0.01] transition-colors">
       <div className="space-y-1">
          <h4 className="text-sm font-bold text-white tracking-tight">{title}</h4>
          <p className="text-xs text-zinc-500 font-medium">{description}</p>
       </div>
       <button 
         onClick={() => setChecked(!checked)}
         className={`w-12 h-6 rounded-[12px] transition-all relative border border-white/10 ${checked ? 'bg-accent/20 border-accent/30' : 'bg-white/5'}`}
       >
          <motion.div 
            animate={{ x: checked ? 26 : 4 }}
            className={`absolute top-1.5 w-3 h-3 rounded-full shadow-sm ${checked ? 'bg-accent accent-shadow' : 'bg-zinc-600'}`}
          />
       </button>
    </div>
  );
}
