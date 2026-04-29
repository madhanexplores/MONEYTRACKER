'use client';

import { useAuth } from '@/context/auth-context';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Briefcase, 
  Dumbbell, 
  Flame,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

export default function Overview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    revenue: 0,
    expenses: 0,
    activeProjects: 0,
    gymStreak: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchOverviewData = async () => {
      try {
        // Fetch revenue/expenses
        const transQuery = query(
          collection(db, 'transactions'),
          where('userId', '==', user.uid),
          orderBy('date', 'desc'),
          limit(5)
        );
        const transSnap = await getDocs(transQuery);
        const transData = transSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRecentTransactions(transData);

        // Fetch totals (in a real app, I'd use cloud functions or aggregation, but here I'll fetch and sum for demo)
        const allTransQuery = query(collection(db, 'transactions'), where('userId', '==', user.uid));
        const allTransSnap = await getDocs(allTransQuery);
        let revenue = 0;
        let expenses = 0;
        allTransSnap.forEach(doc => {
          const data = doc.data();
          if (data.type === 'income') revenue += data.amount;
          else expenses += data.amount;
        });

        // Fetch projects
        const projQuery = query(
          collection(db, 'projects'), 
          where('userId', '==', user.uid), 
          where('status', '==', 'In Progress')
        );
        const projSnap = await getDocs(projQuery);

        setStats({
          revenue,
          expenses,
          activeProjects: projSnap.size,
          gymStreak: 0, // Placeholder for streak logic
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'overview');
      }
    };

    fetchOverviewData();
  }, [user]);

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">Command Center</h1>
          <p className="text-zinc-500 mt-2 text-sm">Welcome back. You have 3 deadlines today.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard/finance"
            className="px-5 py-2.5 bg-accent text-zinc-950 rounded-xl text-sm font-bold hover:opacity-90 transition-all flex items-center gap-2 accent-shadow"
          >
            <Plus className="w-4 h-4" />
            Add Transaction
          </Link>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="MTD Revenue" 
          value={`$${stats.revenue.toLocaleString()}`} 
          trend="+12.5%" 
          trendType="up"
          color="emerald"
        />
        <StatCard 
          label="Expenses" 
          value={`$${stats.expenses.toLocaleString()}`} 
          trend="+3.2%" 
          trendType="down"
          color="rose"
        />
        <StatCard 
          label="Active Projects" 
          value={stats.activeProjects.toString().padStart(2, '0')} 
          trend="3 pending"
          trendType="up"
          color="accent"
        />
        <StatCard 
          label="Gym Streak" 
          value={`${stats.gymStreak} DAYS`} 
          trend="Level 3"
          trendType="up"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Transactions */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-white uppercase opacity-60">Revenue Analytics</h2>
            <Link href="/dashboard/finance" className="text-zinc-500 text-xs hover:text-accent transition-colors uppercase font-bold tracking-widest">View all</Link>
          </div>
          <div className="glass-panel overflow-hidden">
            {recentTransactions.length > 0 ? (
              <div className="divide-y divide-white/5">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors -mx-2 px-2 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        tx.type === 'income' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                      }`}>
                         {tx.type === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-zinc-200">{tx.description || tx.category}</p>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{tx.category} &bull; {new Date(tx.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`font-mono text-base font-bold ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-zinc-400'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-zinc-500 text-sm font-medium">No recent transactions found.</p>
                <button className="text-accent text-xs font-bold uppercase mt-4 hover:underline">Log your first hustle</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, trend, trendType, color }: { label: string, value: string, trend?: string, trendType?: 'up' | 'down', color: string }) {
  const colorMap: any = {
    emerald: 'text-emerald-500',
    rose: 'text-rose-500',
    accent: 'text-accent',
    orange: 'text-orange-400'
  };

  return (
    <div className="stat-card hustle-card flex flex-col gap-1">
      <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-[1px] mb-2">{label}</div>
      <div className="text-3xl font-bold font-mono text-zinc-100 tracking-tight">{value}</div>
      {trend && (
        <div className="flex items-center gap-2 mt-3">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
            trendType === 'up' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
          }`}>
            {trend}
          </span>
        </div>
      )}
    </div>
  );
}
