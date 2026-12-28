'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

import './globals.css';

/** Shown when the root layout itself fails, so it brings its own html and body. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-6 py-16">
          <h1 className="text-3xl font-semibold">Something went wrong</h1>
          <p>The page could not load. Please try again in a moment.</p>
          <p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="border-ink rounded-lg border px-4 py-2 font-medium"
            >
              Try again
            </button>
          </p>
        </main>
      </body>
    </html>
  );
}
