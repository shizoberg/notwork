import "@/launch-space.css";
export function NodeMark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" />
      <circle cx="24" cy="24" r="14" />
      <circle cx="24" cy="24" r="7" />
    </svg>
  );
}
export function MatchWaiting({
  message,
  refresh,
  busy,
}: {
  message: string;
  refresh: () => void;
  busy?: boolean;
}) {
  return (
    <div className="ls-center">
      <div className="ls-orbit ls-search">
        <NodeMark />
      </div>
      <h1>
        Yeni bağlantın
        <br />
        birazdan burada.
      </h1>
      <p className="ls-muted" role="status">
        {message}
      </p>
      <button className="ls-secondary" disabled={busy} onClick={refresh}>
        Tekrar kontrol et
      </button>
    </div>
  );
}
