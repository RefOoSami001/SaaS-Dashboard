import { ReactNode, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '@/store/use-app-store';
import { translations, t } from '@/lib/i18n';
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
  X,
  Smartphone,
  Globe,
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function AppLayout({ children }: { children: ReactNode }) {
  const { token, user, theme, toggleTheme, logout, lang, setLang } = useAppStore();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('whatsapp_token');
    if (!token && !storedToken) {
      setLocation('/login');
    }
  }, [token, setLocation]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
  }, [theme, lang]);

  if (!token) return null;

  const navItems = [
    { icon: LayoutDashboard, label: t(lang, 'nav.dashboard'), path: '/dashboard' },
    { icon: Smartphone, label: t(lang, 'nav.sessions'), path: '/sessions' },
    { icon: Send, label: t(lang, 'nav.sendMessage'), path: '/send' },
    { icon: Users, label: t(lang, 'nav.bulkSend'), path: '/bulk' },
    { icon: Bot, label: t(lang, 'nav.aiAgents'), path: '/ai-agents' },
    { icon: MessageSquare, label: t(lang, 'nav.contacts'), path: '/contacts' },
  ];

  const handleLogout = () => {
    logout();
    setLocation('/login');
  };

  const AppLogo = () => (
    <div className="flex items-center gap-3 px-2">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
        <MessageSquare className="text-white w-5 h-5" />
      </div>
      <div>
        <span className="text-xl font-display font-bold text-foreground tracking-tight block leading-none">
          {lang === 'ar' ? 'الإسكندرية' : 'Alexandria'}
        </span>
        <span className="text-[10px] text-primary font-semibold tracking-widest uppercase opacity-70">WhatsApp AI</span>
      </div>
    </div>
  );

  const NavLinks = () => (
    <>
      <div className="space-y-1 flex-1 mt-8">
        {navItems.map((item) => {
          const isActive = location === item.path || location.startsWith(`${item.path}/`);
          return (
            <Link key={item.path} href={item.path} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group font-medium text-sm",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all",
                  isActive ? "bg-primary text-primary-foreground shadow-md shadow-primary/30" : "bg-muted/50 group-hover:bg-muted"
                )}>
                  <item.icon className="w-4 h-4" />
                </div>
                {item.label}
                {isActive && <div className="ms-auto w-1.5 h-1.5 rounded-full bg-primary" />}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border mt-auto space-y-2">
        <div className="px-4 py-3 rounded-xl bg-muted/30 border border-border/50 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="overflow-hidden flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground">{t(lang, 'common.admin')}</p>
          </div>
        </div>

        <div className="flex gap-2 px-1">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors text-xs font-medium"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors text-xs font-medium"
          >
            <Globe className="w-4 h-4" />
            {lang === 'en' ? 'العربية' : 'English'}
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          {t(lang, 'common.logout')}
        </button>
      </div>
    </>
  );

  return (
    <div className={cn("min-h-screen bg-background flex overflow-hidden font-sans", lang === 'ar' && 'font-[system-ui]')}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 glass-panel border-r border-y-0 border-l-0 relative z-20 shrink-0">
        <div className="p-6 h-full flex flex-col">
          <AppLogo />
          <NavLinks />
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shrink-0">
            <MessageSquare className="text-white w-4 h-4" />
          </div>
          <span className="text-lg font-display font-bold text-foreground">
            {lang === 'ar' ? 'الإسكندرية' : 'Alexandria'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} className="p-2 text-muted-foreground hover:text-foreground">
            <Globe className="w-4 h-4" />
          </button>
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
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative min-w-0">
        <div className="flex-1 overflow-y-auto p-4 pt-20 md:pt-8 md:p-8 relative z-10">
          <div className="max-w-6xl mx-auto animate-fade-in pb-20">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
