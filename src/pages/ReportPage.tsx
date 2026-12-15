import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../api';
import { ErrorState, LoadingState } from '../components/Status';
import { ReportSummary } from '../report/components/report/ReportSummary';
import { REPORT_PAGE_SIZE } from '../report/constants/report';
import type { NormalizedReport, ReportFilterState } from '../report/types';
import { filterReportVulnerabilities, normalizeReportPayload } from '../report/utils/report';
import { formatRepoName } from '../report/utils/format';
import '../report/tokens.css';
import '../report/summary.css';

const initialFilters: ReportFilterState = {
  severity: 'ALL', tool: 'ALL', language: 'ALL', query: '', sort: 'severity',
  tab: 'vulnerabilities', packageFilter: null,
};

export function ReportPage() {
  const { postId = '' } = useParams();
  return <ReportView key={postId} postId={postId} />;
}

function ReportView({ postId }: { postId: string }) {
  const [report, setReport] = useState<NormalizedReport | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState(initialFilters);
  const [limit, setLimit] = useState(REPORT_PAGE_SIZE);

  useEffect(() => {
    let active = true;
    setError('');
    api.report(postId).then(({ data, github_url }) => {
      if (active) setReport(normalizeReportPayload({ ...data }, postId, github_url));
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [postId, attempt]);

  const rows = useMemo(() => filterReportVulnerabilities(report, filters), [report, filters]);
  function update(values: Partial<ReportFilterState>) {
    setFilters(previous => ({ ...previous, ...values }));
    setLimit(REPORT_PAGE_SIZE);
  }
  const title = report && (formatRepoName(report.targetSource) || postId);
  const filtered = filters.query.trim() || filters.tool !== 'ALL' || filters.language !== 'ALL' || filters.severity !== 'ALL';

  return <section className="report-view">
    <nav className="breadcrumbs" aria-label="현재 위치"><Link to="/community">Trending Repositories</Link> / 취약점 보고서</nav>
    <h1>{title || '취약점 분석 보고서'}</h1>
    {error && <ErrorState message={error} onRetry={() => setAttempt(n => n + 1)} />}
    {!error && !report && <LoadingState message="보고서를 불러오는 중입니다." />}
    {report && <>
      <section className="panel report-panel" aria-label="분석 요약">
        <h2>분석 요약</h2>
        <p className="muted">취약점 {report.summary.total}개 · 영향받은 패키지 {report.summary.affectedPackages}개</p>
        <ReportSummary report={report} loading={false} error={null} revealing={false}
          activeSeverity={filters.severity} activeTool={filters.tool} activeLanguage={filters.language}
          onToggleSeverity={severity => update({ severity: filters.severity === severity ? 'ALL' : severity })}
          onToggleTool={tool => update({ tool: filters.tool === tool ? 'ALL' : tool })}
          onToggleLanguage={language => update({ language: filters.language === language ? 'ALL' : language })} />
      </section>
      <section className="panel report-panel">
        <h2>취약점 목록 <small aria-live="polite">{rows.length}개</small></h2>
        <div className="report-controls">
          <input type="search" aria-label="취약점 또는 패키지 검색" placeholder="취약점 또는 패키지 검색" value={filters.query} onChange={e => update({ query: e.target.value })}/>
          <select aria-label="취약점 정렬" value={filters.sort} onChange={e => update({ sort: e.target.value as ReportFilterState['sort'] })}>
            <option value="severity">심각도순</option><option value="cvss">CVSS 점수순</option>
            <option value="package">패키지순</option><option value="published">발표일순</option>
          </select>
          {filtered && <button className="text-button" onClick={() => update(initialFilters)}>필터 초기화</button>}
        </div>
        {rows.slice(0, limit).map(v => <details className="finding" key={v._key}>
          <summary><span className="severity" data-severity={v.severity}>{v.severity}</span> <strong>{v.id}</strong> <span className="muted">{v.package.name} {v.package.version}</span></summary>
          <div className="finding-details">{v.title && <strong>{v.title}</strong>}{v.description && <div className="report-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>{v.description}</ReactMarkdown></div>}
            <p>수정 버전 · {v.fixedVersions.join(', ') || '정보 없음'}</p><p>탐지 도구 · {v.detectedBy.join(', ') || '정보 없음'}</p>
          </div>
        </details>)}
        {!rows.length && <p className="status">{filtered ? '조건에 맞는 취약점이 없습니다.' : '탐지된 취약점이 없습니다.'}</p>}
        {limit < rows.length && <button className="button button--secondary" onClick={() => setLimit(limit + REPORT_PAGE_SIZE)}>더 보기</button>}
      </section>
    </>}
  </section>;
}
