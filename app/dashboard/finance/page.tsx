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
  deleteDoc,
  doc
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { 
  Plus, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter,
  Trash2,
  Calendar,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function Finance() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    category: 'Freelance',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = ['Freelance', 'Consulting', 'Software', 'Rent', 'Food', 'Lifestyle', 'Hardware', 'Other'];

  const fetchData = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', user.uid),
        orderBy('date', 'desc')
      );
      const snap = await getDocs(q);
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));

      const gq = query(collection(db, 'goals'), where('userId', '==', user.uid));
      const gsnap = await getDocs(gq);
      setGoals(gsnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
       handleFirestoreError(error, OperationType.GET, 'transactions');
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        ...formData,
        amount: parseFloat(formData.amount),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsModalOpen(false);
      setFormData({ ...formData, amount: '', description: '' });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'transactions');
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.DELETE, `transactions/${id}`);
    }
  }

  // Analytics Calculation
  const revenueData = transactions
    .filter(t => t.type === 'income')
    .slice(0, 10)
    .reverse()
    .map(t => ({
      date: new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      amount: t.amount
    }));

  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">Finance Command Center</h1>
          <p className="text-zinc-500 mt-2 text-sm">Track every dollar, optimize your hustle profit.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-accent text-zinc-950 font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all accent-shadow"
        >
          <Plus className="w-5 h-5" />
          Log Transaction
        </button>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold flex items-center gap-2 text-white uppercase text-sm opacity-60">
              <TrendingUp className="w-5 h-5 text-accent" />
              Revenue Trends
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
               <span className="w-2 h-2 rounded-full bg-accent accent-shadow" /> Income ($)
            </div>
          </div>
          <div className="w-full h-full pb-12">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="date" 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `$${val}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(5,6,8,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '11px', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ color: '#f4f4f5' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel hover:bg-white/[0.05] transition-all">
             <span className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.2em] mb-4 block opacity-80">Gross Revenue</span>
             <h4 className="text-4xl font-black font-mono text-emerald-400 tracking-tighter">${totalRevenue.toLocaleString()}</h4>
             <p className="text-zinc-500 text-[11px] mt-4 font-bold uppercase tracking-wider">All-time earnings tracked</p>
          </div>
          <div className="glass-panel hover:bg-white/[0.05] transition-all">
             <span className="text-[10px] font-black uppercase text-rose-500 tracking-[0.2em] mb-4 block opacity-80">Burn Rate</span>
             <h4 className="text-4xl font-black font-mono text-rose-400 tracking-tighter">${totalExpenses.toLocaleString()}</h4>
             <p className="text-zinc-500 text-[11px] mt-4 font-bold uppercase tracking-wider">Professional & personal spend</p>
          </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Transaction History</h2>
          <div className="flex items-center gap-2">
            {[ 'All', 'Income', 'Expense' ].map((cat) => (
               <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    filter === cat ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-500 hover:text-zinc-100'
                  }`}
               >
                 {cat}
               </button>
            ))}
          </div>
        </div>

        <div className="glass-panel overflow-hidden p-0 border-white/5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.03] text-[10px] uppercase font-bold text-zinc-500 tracking-[0.2em]">
                <th className="px-6 py-5">Date</th>
                <th className="px-6 py-5">Category</th>
                <th className="px-6 py-5">Description</th>
                <th className="px-6 py-5">Type</th>
                <th className="px-6 py-5 text-right">Amount</th>
                <th className="px-6 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions
                .filter(t => filter === 'All' || t.type === filter.toLowerCase())
                .map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 text-sm font-bold text-zinc-500 font-mono italic">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                      {tx.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-zinc-200 truncate max-w-[200px]">{tx.description || '-'}</td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${tx.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      <span>{tx.type}</span>
                    </div>
                  </td>
                  <td className={`px-6 py-4 text-sm font-mono font-black text-right ${tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-200'}`}>
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-center">
                     <button 
                       onClick={() => deleteTransaction(tx.id)}
                       className="p-2 text-zinc-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
                     >
                       <Trash2 className="w-4 h-4" />
                     </button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-zinc-500 italic text-sm">
                    No transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-8 z-[110] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <Wallet className="w-6 h-6 text-emerald-500" />
                  Log Transaction
                </h2>
                <button 
                   onClick={() => setIsModalOpen(false)}
                   className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                    className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      formData.type === 'income' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-500' : 'bg-zinc-800/50 border-transparent text-zinc-400'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                    className={`p-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                      formData.type === 'expense' ? 'bg-rose-500/10 border-rose-500/40 text-rose-500' : 'bg-zinc-800/50 border-transparent text-zinc-400'
                    }`}
                  >
                    <TrendingDown className="w-4 h-4" />
                    Expense
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold tracking-widest px-1">Amount ($)</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full bg-zinc-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-zinc-500 outline-none font-mono text-lg"
                    placeholder="0.00"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold tracking-widest px-1">Category</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-zinc-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-zinc-500 outline-none text-sm appearance-none"
                    >
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold tracking-widest px-1">Date</label>
                    <div className="relative">
                      <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full bg-zinc-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-zinc-500 outline-none text-sm pr-10"
                      />
                      <Calendar className="w-4 h-4 text-zinc-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold tracking-widest px-1">Description</label>
                  <input 
                    type="text" 
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-zinc-800 border-none rounded-xl p-4 focus:ring-2 focus:ring-zinc-500 outline-none text-sm"
                    placeholder="e.g. Monthly Retainer - Client X"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all mt-4"
                >
                  Record to Ledger
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
