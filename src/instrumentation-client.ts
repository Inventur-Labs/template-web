import * as Sentry from '@sentry/nextjs';

import { sentryDsn, sentryOptions } from '@/lib/monitoring';

// Browser error reporting. Session replay stays off: it records the screen.
if (sentryDsn) Sentry.init(sentryOptions);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
