import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { loginUrl, useAuth } from '../auth/AuthContext';
import { BrandSymbol, BrandWordmark } from './BrandLogo';

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  const { authenticated, email, status, refresh } = useAuth();

  useEffect(() => {
    const small = window.matchMedia('(max-width: 700px)');
    const resize = () => setCollapsed(small.matches);
    small.addEventListener('change', resize);
    return () => small.removeEventListener('change', resize);
  }, []);

  return <aside className={collapsed ? 'sidebar is-closed' : 'sidebar'}>
    <div className="sidebar-top">
      <Link to="/community" className="brand" aria-label="AutoSCA 커뮤니티 홈"><BrandSymbol/><BrandWordmark/></Link>
      <button className="collapse" aria-label={collapsed ? '메뉴 열기' : '메뉴 닫기'} aria-expanded={!collapsed} aria-controls="sidebar-content" onClick={() => setCollapsed(value => !value)}>{collapsed ? '☰' : '×'}</button>
    </div>
    <div id="sidebar-content" hidden={collapsed}>
      <nav aria-label="커뮤니티 메뉴" onClick={() => { if (window.matchMedia('(max-width: 700px)').matches) setCollapsed(true); }}>
        <NavLink className="menu-item" to="/community">Trending Repositories</NavLink>
      </nav>
      <div className="account">
        {status === 'loading' && <span role="status">세션 확인 중</span>}
        {status === 'error' && <><span role="alert">세션을 확인하지 못했습니다.</span><button className="text-button" onClick={() => void refresh()}>다시 시도</button></>}
        {status === 'ready' && (authenticated ? <strong>{email}</strong> : <a href={loginUrl}>AutoSCA 로그인 ↗</a>)}
      </div>
    </div>
  </aside>;
}
