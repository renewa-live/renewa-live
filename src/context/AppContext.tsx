import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { backend } from '../lib/backend';
import { message } from '../lib/format';
import { navigate, usePath } from '../lib/router';

export type PageType = 'home' | 'methods' | 'toolkit' | 'volunteer' | 'login' | 'admin' | 'about' | 'missing';
const PAGES = ['home', 'methods', 'toolkit', 'volunteer', 'login', 'admin', 'about'];

interface AppContextType {
  activePage: PageType;
  setActivePage: (page: PageType) => void;
  /** Email of the signed-in admin, null when signed out, undefined while checking. */
  admin: string | null | undefined;
  isAuthenticated: boolean;
  sessionError: string;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const first = usePath().split('/')[1]?.toLowerCase() || 'home';
  const activePage = (PAGES.includes(first) ? first : 'missing') as PageType;
  const [admin, setAdmin] = useState<string | null | undefined>(undefined);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    backend.currentAdmin().then(setAdmin, (e) => {
      setSessionError(message(e));
      setAdmin(null);
    });
  }, []);

  const setActivePage = useCallback((page: PageType) => navigate(page === 'home' ? '/' : `/${page}`), []);
  const value = useMemo(
    () => ({
      activePage,
      setActivePage,
      admin,
      sessionError,
      isAuthenticated: !!admin,
      loginAdmin: async (email: string, password: string) => setAdmin(await backend.signIn(email, password)),
      logoutAdmin: async () => {
        await backend.signOut();
        setAdmin(null);
        navigate('/');
      },
    }),
    [activePage, admin, sessionError, setActivePage],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
