import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { loginUrl, useAuth } from '../auth/AuthContext';
import { BrandSymbol, BrandWordmark } from './BrandLogo';

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, status, refresh, logout } = useAuth();

  useEffect(() => {
    const small = window.matchMedia('(max-width: 700px)');
    const resize = () => setCollapsed(small.matches);
    small.addEventListener('change', resize);
    return () => small.removeEventListener('change', resize);
  }, []);

  async function onLogout() {
    setBusy(true);
    setError('');
    try { await logout(); }
    catch { setError('로그아웃에 실패했습니다. 다시 시도해 주세요.'); }
    finally { setBusy(false); }
  }

  return <aside className={collapsed ? 'sidebar is-closed' : 'sidebar'}>
    <div className="sidebar-top">
      <Link to="/community" className="brand" aria-label="AutoSCA 커뮤니티 홈"><BrandSymbol/><BrandWordmark/></Link>
      <button className="collapse" aria-label={collapsed ? '메뉴 열기' : '메뉴 닫기'} aria-expanded={!collapsed} aria-controls="sidebar-content" onClick={() => setCollapsed(value => !value)}>{collapsed ? '☰' : '×'}</button>
    </div>
    <div id="sidebar-content" hidden={collapsed}>
      <nav aria-label="커뮤니티 메뉴" onClick={() => { if (window.matchMedia('(max-width: 700px)').matches) setCollapsed(true); }}>
        <NavLink className="menu-item" end to="/community">커뮤니티 홈</NavLink>
        <NavLink className="menu-item" to="/community/trending">Trending Repositories</NavLink>
      </nav>
      <div className="account">
        {status === 'loading' && <span role="status">세션 확인 중</span>}
        {status === 'error' && <><span role="alert">세션을 확인하지 못했습니다.</span><button className="text-button" onClick={() => void refresh()}>다시 시도</button></>}
        {status === 'ready' && (user ? <><strong>{user.name}</strong><div className="muted">{user.email}</div></> : <a href={loginUrl}>AutoSCA 로그인 ↗</a>)}
        {user && <button className="text-button" disabled={busy} onClick={() => void onLogout()}>로그아웃</button>}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  </aside>;
}
