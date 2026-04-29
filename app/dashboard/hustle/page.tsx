'use client';

import { useAuth } from '@/context/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  serverTimestamp, 
  orderBy,
  limit
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { 
  Dumbbell, 
  BookText, 
  Flame, 
  Plus, 
  ChevronRight, 
  Activity,
  History,
  Smile,
  Calendar,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { differenceInDays, parseISO, isYesterday, isToday } from 'date-fns';

export default function Hustle() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'gym' | 'journal'>('gym');
  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  
  const [workoutForm, setWorkoutForm] = useState({
    exercises: [{ name: '', sets: '', reps: '', weight: '' }],
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [journalForm, setJournalForm] = useState({
    content: '',
    mood: 'Good',
    date: new Date().toISOString().split('T')[0]
  });

  const [streaks, setStreaks] = useState({ gym: 0, journal: 0 });

  const calculateStreaks = (ws: any[], js: any[]) => {
    const calc = (items: any[]) => {
      if (items.length === 0) return 0;
      let streak = 0;
      
      const uniqueDates = [...new Set(items.map(i => i.date))].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
      if (!isToday(new Date(uniqueDates[0])) && !isYesterday(new Date(uniqueDates[0]))) return 0;
      
      for (let i = 0; i < uniqueDates.length; i++) {
        const currentDate = new Date(uniqueDates[i]);
        if (i === 0) {
          streak = 1;
        } else {
          const prevDate = new Date(uniqueDates[i-1]);
          if (differenceInDays(prevDate, currentDate) === 1) {
            streak++;
          } else {
            break;
          }
        }
      }
      return streak;
    };

    setStreaks({ gym: calc(ws), journal: calc(js) });
  };

  const fetchData = async () => {
    if (!user) return;
    try {
      const wq = query(collection(db, 'workouts'), where('userId', '==', user.uid), orderBy('date', 'desc'), limit(20));
      const wSnap = await getDocs(wq);
      const wDocs = wSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setWorkouts(wDocs);

      const jq = query(collection(db, 'journalEntries'), where('userId', '==', user.uid), orderBy('date', 'desc'), limit(20));
      const jSnap = await getDocs(jq);
      const jDocs = jSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setJournalEntries(jDocs);

      calculateStreaks(wDocs, jDocs);
    } catch (error) {
       handleFirestoreError(error, OperationType.GET, 'hustle');
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const addWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'workouts'), {
        userId: user.uid,
        ...workoutForm,
        exercises: workoutForm.exercises.filter(ex => ex.name.trim() !== ''),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsWorkoutModalOpen(false);
      setWorkoutForm({ exercises: [{ name: '', sets: '', reps: '', weight: '' }], notes: '', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'workouts');
    }
  };

  const addJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'journalEntries'), {
        userId: user.uid,
        ...journalForm,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsJournalModalOpen(false);
      setJournalForm({ content: '', mood: 'Good', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'journalEntries');
    }
  };

  const addExerciseLayer = () => {
    setWorkoutForm({
      ...workoutForm,
      exercises: [...workoutForm.exercises, { name: '', sets: '', reps: '', weight: '' }]
    });
  };

  return (
    <div className="space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
           <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">The Personal Hustle</h1>
           <p className="text-zinc-500 mt-2 text-sm">Growth isn&apos;t just about bank balances.</p>
        </div>
        <div className="flex gap-4">
           <div className="glass-panel p-3 flex flex-row items-center gap-4 border-orange-500/20 hover:bg-orange-500/5 transition-all">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.4)]">
                 <Flame className="w-5 h-5 text-zinc-950 fill-zinc-950" />
              </div>
              <div>
                 <p className="text-[9px] uppercase font-black text-orange-500 tracking-[1px] opacity-80 leading-none mb-1">Gym Streak</p>
                 <p className="text-xl font-bold text-white leading-none">{streaks.gym} <span className="text-[10px] uppercase font-black opacity-40">Days</span></p>
              </div>
           </div>
           <div className="glass-panel p-3 flex flex-row items-center gap-4 border-accent/20 hover:bg-accent/5 transition-all">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center accent-shadow">
                 <BookText className="w-5 h-5 text-zinc-950 fill-zinc-950" />
              </div>
              <div>
                 <p className="text-[9px] uppercase font-black text-accent tracking-[1px] opacity-80 leading-none mb-1">Mind Streak</p>
                 <p className="text-xl font-bold text-white leading-none">{streaks.journal} <span className="text-[10px] uppercase font-black opacity-40">Days</span></p>
              </div>
           </div>
        </div>
      </header>

      <div className="flex glass-panel p-1 rounded-xl w-fit border-white/5 bg-white/[0.02]">
         <button 
            onClick={() => setActiveTab('gym')}
            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'gym' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            Gym Log
          </button>
          <button 
            onClick={() => setActiveTab('journal')}
            className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === 'journal' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <BookText className="w-4 h-4" />
            Daily Journal
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
           <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-[2px] opacity-40 text-white flex items-center gap-2">
                 {activeTab === 'gym' ? <Activity className="w-4 h-4" /> : <Smile className="w-4 h-4" />}
                 Recent {activeTab === 'gym' ? 'Workouts' : 'Journal Entries'}
              </h2>
              <button
                onClick={() => activeTab === 'gym' ? setIsWorkoutModalOpen(true) : setIsJournalModalOpen(true)}
                className="p-2.5 bg-accent text-zinc-950 rounded-xl hover:opacity-90 transition-all accent-shadow"
              >
                <Plus className="w-5 h-5" />
              </button>
           </div>

           <div className="space-y-4">
              {activeTab === 'gym' ? (
                workouts.map((w) => (
                  <div key={w.id} className="hustle-card relative overflow-hidden group">
                     <div className="flex items-center justify-between mb-5 border-b border-white/5 pb-5">
                        <div className="flex items-center gap-3">
                           <Calendar className="w-3.5 h-3.5 text-accent" />
                           <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">{new Date(w.date).toLocaleDateString()}</span>
                        </div>
                        <span className="text-[9px] font-black text-white/20 uppercase tracking-[1px]">{w.exercises.length} Exercises</span>
                     </div>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {w.exercises.map((ex: any, i: number) => (
                           <div key={i} className="flex flex-col gap-0.5">
                              <span className="text-xs font-bold text-zinc-200 truncate">{ex.name}</span>
                              <span className="text-[10px] font-black text-accent uppercase font-mono">{ex.sets}x{ex.reps} &bull; {ex.weight}kg</span>
                           </div>
                        ))}
                     </div>
                     {w.notes && (
                        <div className="mt-5 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                           <p className="text-[11px] text-zinc-500 font-medium italic leading-relaxed">
                              &quot;{w.notes}&quot;
                           </p>
                        </div>
                     )}
                  </div>
                ))
              ) : (
                journalEntries.map((j) => (
                  <div key={j.id} className="hustle-card group">
                     <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                           <Calendar className="w-3.5 h-3.5 text-accent" />
                           <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">{new Date(j.date).toLocaleDateString()}</span>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-widest">{j.mood}</span>
                     </div>
                     <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap font-medium">
                        {j.content}
                     </p>
                  </div>
                ))
              )}
              
              {((activeTab === 'gym' && workouts.length === 0) || (activeTab === 'journal' && journalEntries.length === 0)) && (
                <div className="py-20 text-center text-zinc-500 italic bg-zinc-900/30 border border-zinc-800 border-dashed rounded-3xl">
                   No activity recorded. Consistency is king.
                </div>
              )}
           </div>
        </div>

        {/* Action Widgets */}
        <div className="space-y-6">
           <div className="hustle-card space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 font-mono">Quotes for the Hunt</h3>
              <p className="text-lg font-medium leading-tight">
                 &quot;Don&apos;t count the days, make the days count.&quot;
              </p>
              <footer className="text-xs text-zinc-500">— Muhammad Ali</footer>
           </div>

           <div className="hustle-card space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 font-mono">Personal Best</h3>
              <div className="divide-y divide-zinc-800">
                <div className="py-3 flex items-center justify-between">
                   <span className="text-sm">Bench Press</span>
                   <span className="font-mono font-bold text-emerald-500">100kg</span>
                </div>
                <div className="py-3 flex items-center justify-between">
                   <span className="text-sm">Squats</span>
                   <span className="font-mono font-bold text-emerald-500">140kg</span>
                </div>
              </div>
           </div>
        </div>
      </div>

      {/* Workout Modal */}
      <AnimatePresence>
        {isWorkoutModalOpen && (
          <>
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" onClick={() => setIsWorkoutModalOpen(false)} />
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8 z-[110] max-h-[90vh] overflow-y-auto">
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                     <Dumbbell className="w-6 h-6" />
                     Log Gym Session
                  </h2>
                  <button onClick={() => setIsWorkoutModalOpen(false)}><X className="w-6 h-6" /></button>
               </div>
               <form onSubmit={addWorkout} className="space-y-6">
                  <div className="space-y-2">
                     <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Workout Date</label>
                     <input 
                       type="date"
                       className="w-full bg-zinc-800 p-4 rounded-xl outline-none" 
                       value={workoutForm.date}
                       onChange={(e) => setWorkoutForm({...workoutForm, date: e.target.value})}
                     />
                  </div>
                  <div className="space-y-4">
                     <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1 block">Exercises</label>
                     {workoutForm.exercises.map((ex, i) => (
                        <div key={i} className="grid grid-cols-12 gap-3">
                           <input 
                             placeholder="Ex: Bench Press"
                             className="col-span-6 bg-zinc-800 p-3 rounded-lg outline-none text-sm"
                             value={ex.name}
                             onChange={(e) => {
                                const newEx = [...workoutForm.exercises];
                                newEx[i].name = e.target.value;
                                setWorkoutForm({...workoutForm, exercises: newEx});
                             }}
                           />
                           <input 
                              placeholder="Sets"
                              className="col-span-2 bg-zinc-800 p-3 rounded-lg outline-none text-sm text-center font-mono"
                              value={ex.sets}
                              onChange={(e) => {
                                const newEx = [...workoutForm.exercises];
                                newEx[i].sets = e.target.value;
                                setWorkoutForm({...workoutForm, exercises: newEx});
                             }}
                           />
                           <input 
                              placeholder="Reps"
                              className="col-span-2 bg-zinc-800 p-3 rounded-lg outline-none text-sm text-center font-mono"
                              value={ex.reps}
                              onChange={(e) => {
                                const newEx = [...workoutForm.exercises];
                                newEx[i].reps = e.target.value;
                                setWorkoutForm({...workoutForm, exercises: newEx});
                             }}
                           />
                           <input 
                              placeholder="kg"
                              className="col-span-2 bg-zinc-800 p-3 rounded-lg outline-none text-sm text-center font-mono"
                              value={ex.weight}
                              onChange={(e) => {
                                const newEx = [...workoutForm.exercises];
                                newEx[i].weight = e.target.value;
                                setWorkoutForm({...workoutForm, exercises: newEx});
                             }}
                           />
                        </div>
                     ))}
                     <button 
                        type="button"
                        onClick={addExerciseLayer}
                        className="w-full py-2 bg-zinc-800 border border-dashed border-zinc-700 rounded-lg text-xs font-bold hover:bg-zinc-700 transition-all font-mono"
                     >+ ADD EXERCISE</button>
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Session Notes</label>
                     <textarea 
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none text-sm min-h-[100px]" 
                        placeholder="How was the pump?"
                        value={workoutForm.notes}
                        onChange={(e) => setWorkoutForm({...workoutForm, notes: e.target.value})}
                     />
                  </div>
                  <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all">Archive Routine</button>
               </form>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Journal Modal */}
      <AnimatePresence>
        {isJournalModalOpen && (
          <>
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" onClick={() => setIsJournalModalOpen(false)} />
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8 z-[110]">
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                     <BookText className="w-6 h-6" />
                     Daily Reflection
                  </h2>
                  <button onClick={() => setIsJournalModalOpen(false)}><X className="w-6 h-6" /></button>
               </div>
               <form onSubmit={addJournal} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1 text-center block">Mood</label>
                        <select 
                           className="w-full bg-zinc-800 p-4 rounded-xl outline-none text-sm appearance-none text-center"
                           value={journalForm.mood}
                           onChange={(e) => setJournalForm({...journalForm, mood: e.target.value})}
                        >
                           <option>Optimistic</option>
                           <option>Focus</option>
                           <option>Exhausted</option>
                           <option>Neutral</option>
                           <option>Creative</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1 text-center block">Date</label>
                        <input 
                           type="date"
                           className="w-full bg-zinc-800 p-4 rounded-xl outline-none text-sm text-center" 
                           value={journalForm.date}
                           onChange={(e) => setJournalForm({...journalForm, date: e.target.value})}
                        />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1 block">Entry</label>
                     <textarea 
                        required
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none text-sm min-h-[220px]" 
                        placeholder="Dump your thoughts here. Clear your cache."
                        value={journalForm.content}
                        onChange={(e) => setJournalForm({...journalForm, content: e.target.value})}
                     />
                  </div>
                  <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all">Sync with Mind</button>
               </form>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
