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
  updateDoc,
  doc,
  deleteDoc
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { 
  Plus, 
  Briefcase, 
  Users, 
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Mail,
  Building2,
  Phone,
  ArrowRight,
  TrendingUp,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'projects' | 'clients'>('projects');
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  // Form states
  const [projData, setProjData] = useState({
    title: '',
    clientName: '',
    status: 'Pending',
    progress: 0,
    budget: '',
    deadline: ''
  });

  const [clientData, setClientData] = useState({
    name: '',
    email: '',
    phone: '',
    company: ''
  });

  const fetchData = async () => {
    if (!user) return;
    try {
      if (activeTab === 'projects') {
        const q = query(
          collection(db, 'projects'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } else {
        const q = query(
          collection(db, 'clients'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setClients(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    } catch (error) {
       handleFirestoreError(error, OperationType.GET, activeTab);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'projects'), {
        userId: user.uid,
        ...projData,
        progress: Number(projData.progress),
        budget: projData.budget ? Number(projData.budget) : 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsProjectModalOpen(false);
      setProjData({ title: '', clientName: '', status: 'Pending', progress: 0, budget: '', deadline: '' });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'projects');
    }
  };

  const addClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'clients'), {
        userId: user.uid,
        ...clientData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsClientModalOpen(false);
      setClientData({ name: '', email: '', phone: '', company: '' });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'clients');
    }
  };

  const updateProgress = async (id: string, newProgress: number) => {
    try {
      const prog = Math.min(100, Math.max(0, newProgress));
      await updateDoc(doc(db, 'projects', id), {
        progress: prog,
        status: prog === 100 ? 'Completed' : prog > 0 ? 'In Progress' : 'Pending',
        updatedAt: serverTimestamp(),
      });
      fetchData();
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, `projects/${id}`);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">Project CRM</h1>
          <div className="flex glass-panel p-1 rounded-xl w-fit border-white/5 bg-white/[0.02]">
             <button 
               onClick={() => setActiveTab('projects')}
               className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                 activeTab === 'projects' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300'
               }`}
             >
               <Briefcase className="w-4 h-4" />
               Projects
             </button>
             <button 
               onClick={() => setActiveTab('clients')}
               className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                 activeTab === 'clients' ? 'bg-white/10 text-white shadow-sm border border-white/10' : 'text-zinc-500 hover:text-zinc-300'
               }`}
             >
               <Users className="w-4 h-4" />
               Clients
             </button>
          </div>
        </div>
        <button
          onClick={() => activeTab === 'projects' ? setIsProjectModalOpen(true) : setIsClientModalOpen(true)}
          className="px-6 py-3 bg-accent text-zinc-950 font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 transition-all accent-shadow"
        >
          <Plus className="w-5 h-5" />
          Add {activeTab === 'projects' ? 'Project' : 'Client'}
        </button>
      </header>

      {/* Content Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {activeTab === 'projects' ? (
            projects.map((proj) => (
              <motion.div 
                layout
                key={proj.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel flex flex-col justify-between hover:bg-white/[0.05] transition-all group"
              >
                <div>
                   <div className="flex items-center justify-between mb-5">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-[1px] border ${
                        proj.status === 'Completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' :
                        proj.status === 'In Progress' ? 'bg-accent/10 border-accent/20 text-accent' :
                        'bg-white/5 border-white/10 text-zinc-500'
                      }`}>
                        {proj.status}
                      </span>
                      <button className="text-zinc-600 hover:text-zinc-400 p-1.5 hover:bg-white/5 rounded-lg transition-all"><MoreVertical className="w-4 h-4" /></button>
                   </div>
                   <h3 className="text-lg font-bold mb-1 truncate text-white tracking-tight">{proj.title}</h3>
                   <p className="text-xs text-zinc-500 mb-8 flex items-center gap-2 font-medium">
                      <Building2 className="w-3.5 h-3.5 text-accent opacity-60" />
                      {proj.clientName || 'Private Client'}
                   </p>
                </div>

                <div className="space-y-4">
                   <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[1px] mb-2">
                     <span className="text-zinc-500">Progress</span>
                     <span className="text-white bg-white/5 px-2 py-0.5 rounded font-mono">{proj.progress}%</span>
                   </div>
                   <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden relative">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${proj.progress}%` }}
                        className="h-full bg-accent accent-shadow transition-all"
                      />
                   </div>
                   <div className="flex items-center justify-between mt-8 pt-5 border-t border-white/5">
                      <div className="flex flex-col gap-0.5">
                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-[1px]">Budget</p>
                        <p className="font-mono font-black text-sm text-zinc-100">${proj.budget?.toLocaleString() || 0}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => updateProgress(proj.id, proj.progress - 10)}
                          className="w-8 h-8 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all font-mono font-black"
                        >-</button>
                        <button 
                          onClick={() => updateProgress(proj.id, proj.progress + 10)}
                          className="w-8 h-8 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-all font-mono font-black"
                        >+</button>
                      </div>
                   </div>
                </div>
              </motion.div>
            ))
          ) : (
            clients.map((client) => (
              <motion.div 
                layout
                key={client.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel flex flex-col hover:bg-white/[0.05] transition-all group"
              >
                <div className="flex items-center gap-4 mb-8">
                   <div className="w-14 h-14 rounded-[18px] bg-accent/10 border border-accent/20 flex items-center justify-center relative overflow-hidden accent-shadow">
                      <Users className="w-6 h-6 text-accent" />
                   </div>
                   <div>
                      <h3 className="font-bold text-white tracking-tight">{client.name}</h3>
                      <p className="text-[10px] text-accent uppercase font-black tracking-[1px] opacity-60 leading-none mt-1">{client.company || 'Private Client'}</p>
                   </div>
                </div>
                <div className="space-y-4 pt-6 border-t border-white/5 mt-auto">
                   <div className="flex items-center gap-3 text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
                      <Mail className="w-4 h-4 text-accent/40" />
                      <span className="truncate">{client.email || 'No email registered'}</span>
                   </div>
                   <div className="flex items-center gap-3 text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">
                      <Phone className="w-4 h-4 text-accent/40" />
                      <span>{client.phone || 'No phone callback'}</span>
                   </div>
                </div>
                <button className="mt-8 w-full py-3.5 bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[1px] rounded-xl hover:bg-accent hover:text-zinc-950 hover:border-transparent transition-all flex items-center justify-center gap-2">
                  Project Dossier
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
        
        {/* Empty States */}
        {((activeTab === 'projects' && projects.length === 0) || (activeTab === 'clients' && clients.length === 0)) && (
          <div className="col-span-full py-20 text-center space-y-4 bg-zinc-900/30 border border-zinc-800 border-dashed rounded-3xl">
             <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4">
                {activeTab === 'projects' ? <Briefcase className="w-8 h-8 text-zinc-700" /> : <Users className="w-8 h-8 text-zinc-700" />}
             </div>
             <p className="text-zinc-500 italic">No {activeTab} found. Start building your network.</p>
             <button 
               onClick={() => activeTab === 'projects' ? setIsProjectModalOpen(true) : setIsClientModalOpen(true)}
               className="text-zinc-100 text-sm font-bold flex items-center gap-2 mx-auto hover:underline"
             >
               Add your first {activeTab.slice(0, -1)}
               <Plus className="w-4 h-4" />
             </button>
          </div>
        )}
      </div>

      {/* Project Modal */}
      <AnimatePresence>
        {isProjectModalOpen && (
          <>
             <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" onClick={() => setIsProjectModalOpen(false)} />
             <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-8 z-[110]">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">New Project</h2>
                  <button onClick={() => setIsProjectModalOpen(false)}><X className="w-6 h-6" /></button>
                </div>
                <form onSubmit={addProject} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Project Title</label>
                      <input 
                        required
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                        placeholder="e.g. Website Redesign"
                        value={projData.title}
                        onChange={(e) => setProjData({...projData, title: e.target.value})}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Client Name</label>
                      <input 
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                        placeholder="Select or enter client name"
                        value={projData.clientName}
                        onChange={(e) => setProjData({...projData, clientName: e.target.value})}
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Budget ($)</label>
                        <input 
                          type="number"
                          className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500 font-mono" 
                          placeholder="0.00"
                          value={projData.budget}
                          onChange={(e) => setProjData({...projData, budget: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Deadline</label>
                        <input 
                          type="date"
                          className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                          value={projData.deadline}
                          onChange={(e) => setProjData({...projData, deadline: e.target.value})}
                        />
                      </div>
                   </div>
                   <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all">Launch Project</button>
                </form>
             </div>
          </>
        )}
      </AnimatePresence>

      {/* Client Modal */}
      <AnimatePresence>
        {isClientModalOpen && (
          <>
             <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]" onClick={() => setIsClientModalOpen(false)} />
             <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-8 z-[110]">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold">New Client</h2>
                  <button onClick={() => setIsClientModalOpen(false)}><X className="w-6 h-6" /></button>
                </div>
                <form onSubmit={addClient} className="space-y-6">
                   <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Contact Name</label>
                      <input 
                        required
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                        placeholder="John Doe"
                        value={clientData.name}
                        onChange={(e) => setClientData({...clientData, name: e.target.value})}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Company</label>
                      <input 
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                        placeholder="Acme Corp"
                        value={clientData.company}
                        onChange={(e) => setClientData({...clientData, company: e.target.value})}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-mono uppercase text-zinc-500 font-bold px-1">Email</label>
                      <input 
                        type="email"
                        className="w-full bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 focus:ring-zinc-500" 
                        placeholder="john@example.com"
                        value={clientData.email}
                        onChange={(e) => setClientData({...clientData, email: e.target.value})}
                      />
                   </div>
                   <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-zinc-200 transition-all">Add Client</button>
                </form>
             </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
