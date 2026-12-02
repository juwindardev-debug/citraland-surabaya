import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm uppercase tracking-widest text-accent">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-fg">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Tautan yang Anda tuju tidak tersedia.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
