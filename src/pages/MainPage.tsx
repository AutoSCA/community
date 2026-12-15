import { useEffect, useState } from 'react';
import { api, ApiError, type ListResponse } from '../api';
import { loginUrl, useAuth } from '../auth/AuthContext';
import { RepositoryCard } from '../components/RepositoryCard';
import { EmptyState, ErrorState, LoadingState } from '../components/Status';

export function MainPage() {
  const { authenticated, refresh } = useAuth();
  const [sort, setSort] = useState('default');
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const [page, setPage] = useState<ListResponse | null>(null);
  const [listError, setListError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setPage(null);
    setListError('');
    api.list(sort, cursors[cursors.length - 1])
      .then(result => { if (active) setPage(result); })
      .catch(err => { if (active) setListError(err.message); });
    return () => { active = false; };
  }, [sort, cursors, attempt, authenticated]);

  async function like(id: string, liked: boolean) {
    setNotice('');
    if (!page?.authenticated || !authenticated) {
      setNeedsLogin(true);
      return;
    }
    setNeedsLogin(false);
    setBusy(true);
    try {
      const { data } = await api.like(id, liked);
      if (sort === 'likes') {
        setCursors([undefined]);
      } else {
        setPage(current => current && {
          ...current,
          data: current.data.map(repository => repository.postId === data.postId
            ? { ...repository, likeCount: data.likeCount, isLiked: data.isLiked }
            : repository),
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) { setNeedsLogin(true); void refresh(); }
      else setNotice(err instanceof Error ? err.message : '좋아요 변경에 실패했습니다.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="main-page">
    <header className="main-page-header"><h1>Trending Repositories</h1><p>GitHub 트렌딩을 기반으로 분석된 저장소를 확인하세요.</p></header>
    <div className="repository-controls">
      <select aria-label="저장소 정렬" value={sort} onChange={e => { setSort(e.target.value); setCursors([undefined]); }}>
        <option value="default">기본순</option><option value="likes">좋아요 인기순</option>
      </select>
    </div>
    {needsLogin && <p className="status" role="status">좋아요를 누르려면 <a href={loginUrl}>AutoSCA에 로그인</a>해 주세요.</p>}
    {notice && <ErrorState message={notice}/>}
    {listError && <ErrorState message={listError} onRetry={() => setAttempt(n => n + 1)} />}
    {!page && !listError && <LoadingState message="저장소를 불러오는 중입니다."/>}
    {page && <>
      {page.data.length ? <div className="repository-grid">{page.data.map(repository =>
        <RepositoryCard key={repository.postId} repository={repository} busy={busy} onLike={() => void like(repository.postId, repository.isLiked)}/>
      )}</div> : <EmptyState message="표시할 저장소가 없습니다."/>}
      <nav className="repository-pagination" aria-label="저장소 목록 페이지">
        <button className="button" disabled={cursors.length === 1} onClick={() => setCursors(c => c.slice(0, -1))}>이전</button>
        <span>{cursors.length} 페이지</span>
        <button className="button" disabled={!page.pagination.next_cursor} onClick={() => setCursors(c => [...c, page.pagination.next_cursor!])}>다음</button>
      </nav>
    </>}
  </section>;
}
