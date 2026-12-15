export interface Summary { total: number; affectedPackages: number; bySeverity: Record<string, number>; byTool: Record<string, number>; detectedByMultipleTools: number | null }
export interface Repository { postId: string; github_url: string; generatedAt: string | null; ecosystems: string[]; summary: Summary | null; report_available: boolean; likeCount: number; isLiked: boolean }
export interface Vulnerability { id: string; severity?: string; title?: string | null; description?: string | null; cvssScore?: number | null; package?: { name?: string; version?: string; ecosystem?: string }; fixedVersions?: string[]; detectedBy?: string[] }
export interface Report { summary: Summary; vulnerabilities: Vulnerability[]; generatedAt?: string }
export interface ListResponse { result: true; data: Repository[]; authenticated: boolean; pagination: { next_cursor: string | null; has_next: boolean; count: number; limit: number; sort: string } }
const base = (import.meta.env.VITE_API_BASE_URL || 'https://api.autosca.cloud').replace(/\/$/, '');
const endpoints = { me: import.meta.env.VITE_AUTOSCA_AUTH_ME_URL || '/autosca-get-auth-me', list: import.meta.env.VITE_TRENDING_LIST_URL || '/autosca-get-trending-list', report: import.meta.env.VITE_TRENDING_REPORT_URL || '/autosca-get-trending-report', postLike: import.meta.env.VITE_TRENDING_POST_LIKE_URL || '/autosca-post-trending-like', deleteLike: import.meta.env.VITE_TRENDING_DELETE_LIKE_URL || '/autosca-delete-trending-like' };
export class ApiError extends Error { constructor(message: string, readonly status: number) { super(message); } }
async function request<T>(endpoint: string | undefined, query = '', init?: RequestInit): Promise<T> {
  if (!endpoint) throw new Error('API URL이 설정되지 않았습니다.');
  const response = await fetch(`${base}${endpoint}${query}`, { credentials: 'include', ...init });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.result !== true) throw new ApiError(typeof body?.data === 'string' ? body.data : `요청에 실패했습니다. (${response.status})`, response.status);
  return body as T;
}
export const api = {
  me: () => request<{ result: true; authenticated: boolean; email?: string }>(endpoints.me, '', { cache: 'no-store' }),
  list: (sort: string, cursor?: string, limit = 9) => { const q = new URLSearchParams({ sort, limit: String(limit) }); if (cursor) q.set('cursor', cursor); return request<ListResponse>(endpoints.list, `?${q}`); },
  report: (postId: string) => request<{ result: true; postId: string; github_url: string; data: Report }>(endpoints.report, `?${new URLSearchParams({ postId })}`),
  like: (postId: string, liked: boolean) => request<{ result: true; data: { postId: string; likeCount: number; isLiked: boolean } }>(liked ? endpoints.deleteLike : endpoints.postLike, '', { method: liked ? 'DELETE' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ postId }) })
};
