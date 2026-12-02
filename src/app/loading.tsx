export default function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg">
      <div className="flex flex-col items-center gap-3 text-muted">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-border-strong border-t-accent" />
        <span className="text-sm">Memuat…</span>
      </div>
    </div>
  );
}
