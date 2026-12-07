"use client";

import { useEffect } from "react";

/* Global error boundary (Next.js app/error.tsx). Demo-only error handling:
   no external error service is wired (no Sentry DSN for this demo), so
   failures are reported to the console and the visitor gets a working
   way back instead of a blank page. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Adwoa's Kitchen demo error:", error);
  }, [error]);

  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
      <main className="wrap" style={{ paddingTop: 48 }}>
        <h1 style={{ fontSize: 30 }}>Something went wrong in the kitchen.</h1>
        <p className="muted">
          The page hit a problem and could not load. Nothing was ordered and no
          payment was taken.
        </p>
        <button className="btn" style={{ maxWidth: 260 }} onClick={() => reset()}>
          Try again
        </button>
        <p style={{ marginTop: 16 }}>
          <a href="/">← Back to the menu</a>
        </p>
      </main>
    </div>
  );
}
