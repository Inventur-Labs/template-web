import { supabaseEnv } from '@/lib/env';

/**
 * Health check for UptimeRobot: 200 when the site and the database both answer,
 * 503 when the database does not. Says nothing about why, because anyone can
 * open it; the reason is in the server log. src/proxy.ts skips it.
 */
export const dynamic = 'force-dynamic';

const TIMEOUT_MS = 5000;

export async function GET() {
  const ok = await databaseAnswers();
  return Response.json(
    { status: ok ? 'ok' : 'error' },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}

/**
 * Runs public.health_check() (supabase/migrations). Supabase's own health
 * addresses answer without asking the database, so they miss an outage.
 */
async function databaseAnswers(): Promise<boolean> {
  try {
    const { url, publishableKey } = supabaseEnv();
    const response = await fetch(`${url}/rest/v1/rpc/health_check`, {
      method: 'POST',
      headers: { apikey: publishableKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const ok = response.ok && (await response.json()) === true;
    if (!ok) console.error(`Health check: the database did not answer (${response.status})`);
    return ok;
  } catch (error) {
    console.error('Health check: Supabase could not be reached', error);
    return false;
  }
}
