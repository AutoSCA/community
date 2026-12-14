export function LoadingState({ message = '불러오는 중입니다.' }: { message?: string }) { return <p className="status" role="status">{message}</p>; }
export function EmptyState({ message }: { message: string }) { return <p className="status">{message}</p>; }
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) { return <div className="status" role="alert">{message}{onRetry && <button className="text-button" onClick={onRetry}>다시 시도</button>}</div>; }
