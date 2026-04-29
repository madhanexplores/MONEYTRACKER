'use client';

import { useAuth } from '@/context/auth-context';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, deleteDoc, orderBy } from 'firebase/firestore';
import { 
  Target, 
  Plus, 
  Trash2, 
  TrendingUp, 
  ShieldCheck, 
  Laptop,
  PiggyBank
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Goal {
  id: string;
  title: string;
  current: number;
  target: number;
  type: string;
}

export default function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', target: 0, current: 0 });

  const fetchData = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'goals'), 
        where('userId', '==', user.uid),
        orderBy('target', 'desc')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal));
      setGoals(data.length > 0 ? data : [
        { id: '1', title: 'Tax Reserve', current: 12000, target: 20000, type: 'tax' },
        { id: '2', title: 'Emergency Fund', current: 8500, target: 10000, type: 'safety' },
        { id: '3', title: 'New Laptop', current: 1400, target: 3500, type: 'hardware' }
      ]);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'goals'), {
        ...newGoal,
        userId: user.uid,
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setNewGoal({ title: '', target: 0, current: 0 });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user || id.length === 1) return; // Don't delete mock data
    try {
      await deleteDoc(doc(db, 'goals', id));
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateGoalProgress = async (id: string, amount: number) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    try {
      const gRef = doc(db, 'goals', id);
      await updateDoc(gRef, { current: Math.max(0, goal.current + amount) });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal || !user) return;
    try {
      const gRef = doc(db, 'goals', editingGoal.id);
      await updateDoc(gRef, { 
        title: editingGoal.title,
        current: editingGoal.current,
        target: editingGoal.target
      });
      setEditingGoal(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">Financial Milestones</h1>
           <p className="text-zinc-500 mt-2 text-sm">Visualize your progress towards ultimate freedom.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-accent text-zinc-950 font-black rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all accent-shadow uppercase tracking-tighter text-sm"
        >
          <Plus className="w-5 h-5" />
          Define New Goal
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {goals.map((goal) => {
          const percent = Math.min(100, Math.round((goal.current / goal.target) * 100));
          return (
            <motion.div 
              key={goal.id}
              layout
              className="glass-panel group relative overflow-hidden flex flex-col justify-between min-h-[320px] bg-white/[0.02] border-white/5 hover:bg-white/[0.04] transition-all"
            >
              <div className="flex justify-between items-start mb-8">
                 <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center accent-shadow">
                    {goal.title.toLowerCase().includes('laptop') ? <Laptop className="w-6 h-6 text-accent" /> :
                     goal.title.toLowerCase().includes('tax') ? <ShieldCheck className="w-6 h-6 text-accent" /> :
                     <PiggyBank className="w-6 h-6 text-accent" />}
                 </div>
                 <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setEditingGoal(goal)}
                      className="p-2 bg-white/5 border border-white/10 rounded-lg text-zinc-500 hover:text-white transition-all"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => deleteGoal(goal.id)}
                      className="p-2 bg-rose-500/5 border border-rose-500/10 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-black uppercase text-accent tracking-[2px]">{percent}% Complete</span>
                 </div>
              </div>

              <div>
                 <h3 className="text-xl font-bold text-white tracking-tight mb-2 truncate">{goal.title}</h3>
                 <div className="flex items-baseline gap-2 mb-6 font-mono">
                    <span className="text-2xl font-black text-zinc-100">${goal.current.toLocaleString()}</span>
                    <span className="text-xs text-zinc-600 uppercase font-black tracking-widest">/ ${goal.target.toLocaleString()}</span>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      className="h-full bg-accent accent-shadow relative transition-all duration-1000 ease-out"
                    />
                 </div>

                 <div className="flex items-center gap-2 pt-2">
                    <button 
                      onClick={() => updateGoalProgress(goal.id, -500)}
                      className="flex-1 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-white/10 transition-all"
                    >-$500</button>
                    <button 
                      onClick={() => updateGoalProgress(goal.id, 500)}
                      className="flex-1 py-2.5 bg-accent/10 border border-accent/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-accent hover:bg-accent hover:text-zinc-950 transition-all"
                    >+$500</button>
                 </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md glass-panel bg-[#050608]/90 border-white/10 p-8"
            >
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">New Strategic Goal</h2>
              <form onSubmit={handleAddGoal} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Goal Objective</label>
                  <input 
                    type="text" 
                    required
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                    placeholder="e.g., Office Upgrade"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all placeholder:text-zinc-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Target ($)</label>
                    <input 
                      type="number" 
                      required
                      value={newGoal.target || ''}
                      onChange={(e) => setNewGoal({...newGoal, target: Number(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Initial ($)</label>
                    <input 
                      type="number" 
                      value={newGoal.current || ''}
                      onChange={(e) => setNewGoal({...newGoal, current: Number(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all font-mono"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-accent text-zinc-950 font-black uppercase tracking-[1px] rounded-xl hover:opacity-90 transition-all accent-shadow mt-4"
                >
                  Authorize Goal
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {editingGoal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingGoal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md glass-panel bg-[#050608]/90 border-white/10 p-8"
            >
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Adjust Strategic Goal</h2>
              <form onSubmit={handleUpdateGoal} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Goal Objective</label>
                  <input 
                    type="text" 
                    required
                    value={editingGoal.title}
                    onChange={(e) => setEditingGoal({...editingGoal, title: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Target ($)</label>
                    <input 
                      type="number" 
                      required
                      value={editingGoal.target}
                      onChange={(e) => setEditingGoal({...editingGoal, target: Number(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-zinc-500 tracking-[2px]">Current ($)</label>
                    <input 
                      type="number" 
                      required
                      value={editingGoal.current}
                      onChange={(e) => setEditingGoal({...editingGoal, current: Number(e.target.value)})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 transition-all font-mono"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full py-4 bg-accent text-zinc-950 font-black uppercase tracking-[1px] rounded-xl hover:opacity-90 transition-all accent-shadow mt-4"
                >
                  Confirm Adjustments
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
