import { ReactNode, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '@/store/use-app-store';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Send, 
  Users, 
  Bot, 
  LogOut, 
  Moon, 
  Sun,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function AppLayout({ children }: { children: ReactNode }) {
  const { token, user, theme, toggleTheme, logout } = useAppStore();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Check local storage for initial auth sync if Zustand didn't persist fast enough
    const storedToken = localStorage.getItem('whatsapp_token');
    if (!token && !storedToken) {
      setLocation('/login');
    }
  }, [token, setLocation]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  if (!token) return null; // Will redirect

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: MessageSquare, label: 'Sessions', path: '/sessions' },
    { icon: Send, label: 'Send Message', path: '/send' },
    { icon: Users, label: 'Bulk Send', path: '/bulk' },
    { icon: Bot, label: 'AI Agents', path: '/ai-agents' },
  ];

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const NavLinks = () => (
    <>
      <div className="space-y-2 flex-1 mt-8">
        {navItems.map((item) => {
          const isActive = location === item.path || location.startsWith(`${item.path}/`);
          return (
            <Link key={item.path} href={item.path} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group font-medium",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive && "text-primary")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="pt-6 border-t border-border mt-auto">
        <div className="px-4 py-3 rounded-xl bg-card border border-border flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-sm font-semibold truncate text-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 glass-panel border-r border-y-0 border-l-0 relative z-20">
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shadow-lg shadow-primary/20">
              <MessageSquare className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-display font-bold text-foreground tracking-tight">QWati</span>
          </div>
          <NavLinks />
        </div>
      </aside>

      {/* Mobile Header & Menu */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
            <MessageSquare className="text-white w-4 h-4" />
          </div>
          <span className="text-lg font-display font-bold text-foreground">QWati</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 text-muted-foreground hover:text-foreground">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-foreground">
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-background/95 backdrop-blur-xl pt-20 px-4 pb-4 flex flex-col md:hidden"
          >
             <NavLinks />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="hidden md:flex h-20 items-center justify-end px-8 border-b border-border/50 bg-background/50 backdrop-blur-sm shrink-0">
          <button 
            onClick={toggleTheme} 
            className="w-10 h-10 rounded-full flex items-center justify-center bg-card border border-border hover:border-primary transition-colors shadow-sm"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 pt-20 md:pt-8 md:p-8 relative z-10">
          <div className="max-w-6xl mx-auto animate-fade-in pb-20">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
