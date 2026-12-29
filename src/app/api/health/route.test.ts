import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('answers 200 when the database does', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(true));
    vi.stubGlobal('fetch', fetchMock);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://example.supabase.co/rest/v1/rpc/health_check',
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: 'POST', cache: 'no-store' });
  });

  it('answers 503 when Supabase cannot reach the database', async () => {
    const answer = Response.json({ code: 'PGRST001' }, { status: 503 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer));
    expect((await GET()).status).toBe(503);
  });

  it('answers 503 when the migration has not been pushed', async () => {
    const answer = Response.json({ code: 'PGRST202' }, { status: 404 });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer));
    expect((await GET()).status).toBe(503);
  });

  it('answers 503 when something other than the database answers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>')));
    expect((await GET()).status).toBe(503);
  });

  it('answers 503 without the reason when Supabase cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('secret host name')));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'error' });
  });

  it('answers 503 when Supabase is not configured', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect((await GET()).status).toBe(503);
  });
});
