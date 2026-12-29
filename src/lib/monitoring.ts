/**
 * Sentry settings shared by the browser and the server.
 *
 * Off until NEXT_PUBLIC_SENTRY_DSN is set (ADR-002). The DSN is public by
 * design: it can only send reports, never read them.
 */
export const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() ?? '';

export const sentryOptions = {
  dsn: sentryDsn,
  // One page load in ten is timed: enough to see trends inside the free plan.
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,
  // Reports say what broke and where, never who it was or what they typed.
  // Sentry collects most of this by default, so every switch is set here.
  // Turning one on means updating the privacy policy first.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    stackFrameVariables: false,
    queues: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
  },
};
