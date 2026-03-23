import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '@/lib/i18n';

interface User {
  id: string;
  email: string;
}

interface AppState {
  token: string | null;
  user: User | null;
  theme: 'light' | 'dark';
  lang: Lang;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setLang: (lang: Lang) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      theme: 'dark',
      lang: 'en',
      setAuth: (token, user) => set({ token, user }),
      logout: () => {
        localStorage.removeItem('whatsapp_token');
        localStorage.removeItem('whatsapp_user');
        set({ token: null, user: null });
      },
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'whatsapp-dashboard-storage',
    }
  )
);
