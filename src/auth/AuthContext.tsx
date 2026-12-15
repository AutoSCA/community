import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api, ApiError } from '../api';

type Status = 'loading' | 'ready' | 'error';
interface AuthState { authenticated: boolean; status: Status; refresh: () => Promise<void> }
const AuthContext = createContext<AuthState | null>(null);
export const loginUrl = import.meta.env.VITE_AUTOSCA_LOGIN_URL || 'https://autosca.cloud/login';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [status, setStatus] = useState<Status>('loading');
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++version.current;
    try {
      const data = await api.list('default', undefined, 1);
      if (typeof data.authenticated !== 'boolean') throw new Error('세션 확인에 실패했습니다.');
      if (current === version.current) { setAuthenticated(data.authenticated); setStatus('ready'); }
    } catch (error) {
      if (current !== version.current) return;
      if (error instanceof ApiError && error.status === 401) { setAuthenticated(false); setStatus('ready'); }
      else setStatus('error');
    }
  }, []);
  useEffect(() => {
    void refresh();
    const focus = () => void refresh();
    window.addEventListener('focus', focus);
    return () => { version.current++; window.removeEventListener('focus', focus); };
  }, [refresh]);
  return <AuthContext.Provider value={{ authenticated, status, refresh }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('AuthProvider가 필요합니다.'); return value; }
