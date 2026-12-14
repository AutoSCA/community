import { Link } from 'react-router-dom';
import type { Repository } from '../api';
import { formatRepoName } from '../report/utils/format';
import { VulnerabilityChart } from './VulnerabilityChart';

interface Props {
  repository: Repository;
  onLike: () => void;
  busy: boolean;
}

export function RepositoryCard({ repository, onLike, busy }: Props) {
  const name = formatRepoName(repository.github_url) || repository.postId;
  const available = repository.report_available && repository.summary;
  return <article className="panel repository-card">
    <h2>{available ? <Link className="card-link" to={`/community/reports/${encodeURIComponent(repository.postId)}`}>{name}</Link> : name}</h2>
    {available ? <VulnerabilityChart counts={available.bySeverity} /> : <p className="status">보고서를 불러올 수 없습니다.</p>}
    <footer className="card-footer">
      <span className="muted">{repository.ecosystems.join(' · ')}</span>
      <button type="button" className="like-button" disabled={busy} aria-pressed={repository.isLiked} aria-label={`${name} 좋아요 ${repository.likeCount}개`} onClick={onLike}>
        <span aria-hidden="true">{repository.isLiked ? '♥' : '♡'}</span> {repository.likeCount}
      </button>
    </footer>
  </article>;
}
