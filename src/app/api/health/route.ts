import { supabaseEnv } from '@/lib/env';

/**
 * Health check for UptimeRobot: 200 when the site and Supabase both answer,
 * 503 when Supabase does not. Says nothing about why, because anyone can open
 * it; the reason is in the server log. src/proxy.ts skips it.
 */
export const dynamic = 'force-dynamic';

const TIMEOUT_MS = 5000;

export async function GET() {
  const ok = await supabaseAnswers();
  return Response.json(
    { status: ok ? 'ok' : 'error' },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}

async function supabaseAnswers(): Promise<boolean> {
  try {
    const { url, publishableKey } = supabaseEnv();
    const response = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: publishableKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.error(`Health check: Supabase answered ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error('Health check: Supabase did not answer', error);
    return false;
  }
}
