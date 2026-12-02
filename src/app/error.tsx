"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for logging/monitoring in a real deployment.
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-semibold text-fg">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-muted">
          Maaf, ada kendala teknis. Silakan coba lagi.
        </p>
        <button
          onClick={reset}
          className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
