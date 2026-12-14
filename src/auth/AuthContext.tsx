import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface User { email: string; name: string; role: number }
type Status = 'loading' | 'ready' | 'error';
interface AuthState { user: User | null; status: Status; refresh: () => Promise<void>; logout: () => Promise<void>; clearSession: () => void }
const AuthContext = createContext<AuthState | null>(null);
const base = (import.meta.env.VITE_API_BASE_URL || 'https://api.autosca.cloud').replace(/\/$/, '');
export const loginUrl = import.meta.env.VITE_AUTOSCA_LOGIN_URL || 'https://autosca.cloud/login';

export function AuthProvider({ children }: { children: ReactNode }) {
 const [user,setUser] = useState<User | null>(null); const [status,setStatus] = useState<Status>('loading'); const version = useRef(0);
 const clearSession = useCallback(() => { version.current++; setUser(null); setStatus('ready'); }, []);
 const refresh = useCallback(async () => {
  const current = ++version.current;
  try {
   const res = await fetch(`${base}/gachon-p-project-sca-get-auth-me`, { credentials:'include', cache:'no-store' });
   const data = await res.json().catch(() => null);
   if (res.status === 401 || (res.ok && data?.result && !data.authenticated)) { if(current===version.current){setUser(null);setStatus('ready')} return; }
   if (!res.ok || !data?.result || typeof data.email !== 'string' || !data.email.trim()) throw new Error('세션 확인에 실패했습니다.');
   const email = data.email.trim().toLowerCase();
   if(current===version.current){setUser({email,name:email.split('@')[0] || email,role:Number(data.role ?? 0)});setStatus('ready')}
  } catch { if(current===version.current)setStatus('error'); }
 }, []);
 useEffect(() => { void refresh(); const focus=()=>void refresh(); window.addEventListener('focus',focus); window.addEventListener('autosca-session-expired',clearSession); return ()=>{version.current++;window.removeEventListener('focus',focus);window.removeEventListener('autosca-session-expired',clearSession)} }, [refresh,clearSession]);
 const logout = useCallback(async () => { const res=await fetch(`${base}/gachon-p-project-sca-post-auth-logout`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'}}); const data=await res.json().catch(()=>null); if(!res.ok||!data?.result)throw new Error('로그아웃에 실패했습니다. 다시 시도해 주세요.'); clearSession(); },[clearSession]);
 return <AuthContext.Provider value={{user,status,refresh,logout,clearSession}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider가 필요합니다.');return value}
