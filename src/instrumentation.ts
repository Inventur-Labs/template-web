import * as Sentry from '@sentry/nextjs';

// Server error reporting. A route that sets `runtime = 'edge'` also needs a
// sentry.edge.config.ts, imported here the same way.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
