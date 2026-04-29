'use client';

import { useAuth } from '@/context/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  Briefcase, 
  Dumbbell, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Zap,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import Image from 'next/image';

const NavContent = ({ pathname, user, setIsSidebarOpen, logout, navItems }: any) => (
  <div className="flex flex-col h-full py-8 px-4">
    <div className="flex items-center gap-3 px-4 mb-12">
      <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center accent-shadow">
        <Zap className="w-5 h-5 text-zinc-950 fill-zinc-950" />
      </div>
      <span className="font-bold text-xl tracking-tight text-white">Flow</span>
    </div>

    <nav className="flex-1 space-y-2">
      {navItems.map((item: any) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              isActive 
                ? 'bg-accent/10 text-accent border border-accent/20' 
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
            }`}
            onClick={() => setIsSidebarOpen(false)}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium text-sm">{item.name}</span>
          </Link>
        );
      })}
    </nav>

    <div className="mt-auto pt-6 border-t border-white/5">
      <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-white/5 rounded-2xl border border-white/10">
        <div className="relative w-8 h-8">
          <Image 
            src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}&background=3B82F6&color=fff`} 
            alt={user.displayName || 'User'} 
            fill
            className="rounded-full border border-white/10 object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="font-medium text-xs text-white truncate">{user.displayName}</span>
          <span className="text-[10px] text-zinc-500 truncate">{user.email}</span>
        </div>
      </div>
      <button
        onClick={() => logout()}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-all font-sans text-sm"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Logout</span>
      </button>
    </div>
  </div>
);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#050608] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Finance', href: '/dashboard/finance', icon: Wallet },
    { name: 'Goals', href: '/dashboard/goals', icon: Target },
    { name: 'Projects', href: '/dashboard/projects', icon: Briefcase },
    { name: 'Hustle & Health', href: '/dashboard/hustle', icon: Dumbbell },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050608] flex flex-col md:flex-row text-[#E5E7EB] font-sans">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0 z-[60]">
        <div className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-accent fill-accent" />
          <span className="font-bold text-lg">Flow</span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 -mr-2 text-zinc-400"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 h-screen sticky top-0 border-r border-white/10 glass overflow-y-auto">
        <NavContent 
          navItems={navItems} 
          pathname={pathname} 
          user={user} 
          setIsSidebarOpen={setIsSidebarOpen} 
          logout={logout} 
        />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[65] md:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-[#050608]/95 backdrop-blur-2xl z-[70] md:hidden border-r border-white/10"
            >
              <NavContent 
                navItems={navItems} 
                pathname={pathname} 
                user={user} 
                setIsSidebarOpen={setIsSidebarOpen} 
                logout={logout} 
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>


      <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
