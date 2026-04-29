'use client';

import { useAuth } from '@/context/auth-context';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowRight, Wallet, Briefcase, Zap, Dumbbell } from 'lucide-react';

export default function Home() {
  const { user, signIn, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-12 h-12 rounded-full border-t-2 border-zinc-100" 
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050608]">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.05)_0%,transparent_50%)]" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px] -z-10 animate-pulse" style={{ animationDelay: '1s' }} />

      <main className="container mx-auto px-6 pt-32 pb-24 text-center">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <div className="inline-flex glass-panel items-center px-4 py-1.5 rounded-full border-accent/20 text-[10px] font-black tracking-[2px] text-accent uppercase mb-10">
            <span className="w-2 h-2 rounded-full bg-accent mr-2 animate-pulse accent-shadow" />
            STABLE RELEASE V1.0
          </div>
          
          <h1 className="text-6xl md:text-9xl font-black tracking-tighter mb-8 text-white leading-[0.9]">
            FREELANCE<br/><span className="text-zinc-600">FLOW</span>
          </h1>
          
          <p className="text-zinc-500 text-lg md:text-xl max-w-xl mx-auto mb-14 font-medium leading-relaxed">
            The high-performance command center for modern freelancers. 
            Engineered for growth, designed for clarity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <button
              onClick={signIn}
              className="px-10 py-5 bg-accent text-zinc-950 font-black uppercase tracking-[1px] rounded-2xl flex items-center gap-3 hover:opacity-90 transition-all accent-shadow group text-sm"
            >
              INITIALIZE FLOW
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#features"
              className="px-10 py-5 glass-panel border-white/10 text-white font-black uppercase tracking-[1px] rounded-2xl hover:bg-white/5 transition-all text-sm"
            >
              BROWSE MODULES
            </a>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <section id="features" className="mt-40 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard 
            icon={<Wallet className="w-6 h-6 text-accent" />}
            title="FINANCE"
            description="Track every dollar. Revenue analytics and real-time cash flow monitoring with cold-hard logic."
          />
          <FeatureCard 
            icon={<Briefcase className="w-6 h-6 text-accent" />}
            title="PROJECTS"
            description="Manage your client pipeline with precision tracking and progress visuals that never lie."
          />
          <FeatureCard 
            icon={<Dumbbell className="w-6 h-6 text-accent" />}
            title="HEALTH"
            description="Gym logs and habit tracking with streak systems to reward consistency and physical growth."
          />
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-accent" />}
            title="VELOCITY"
            description="High-density information designed for professionals who demand speed and excellence."
          />
        </section>
      </main>

      <footer className="py-12 border-t border-white/5 text-center text-zinc-600 text-[10px] font-black uppercase tracking-[2px]">
        <p>&copy; 2026 FreelanceFlow. Built for the elite.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-10 glass-panel border-white/5 bg-white/[0.02] text-left group hover:border-accent/30 transition-all"
    >
      <div className="mb-6 p-3 w-fit rounded-xl bg-accent/5 border border-accent/10 group-hover:bg-accent/10 transition-all">{icon}</div>
      <h3 className="text-sm font-black tracking-[2px] mb-4 text-white uppercase">{title}</h3>
      <p className="text-zinc-500 text-xs leading-relaxed font-medium group-hover:text-zinc-400 transition-colors">{description}</p>
    </motion.div>
  );
}
