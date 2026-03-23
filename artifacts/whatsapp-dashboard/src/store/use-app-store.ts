import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
}

interface AppState {
  token: string | null;
  user: User | null;
  theme: 'light' | 'dark';
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      theme: 'dark', // Default to dark for modern SaaS feel
      setAuth: (token, user) => set({ token, user }),
      logout: () => {
        localStorage.removeItem('whatsapp_token');
        localStorage.removeItem('whatsapp_user');
        set({ token: null, user: null });
      },
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'whatsapp-dashboard-storage',
    }
  )
);
