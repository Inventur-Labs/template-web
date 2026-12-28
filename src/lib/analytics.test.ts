import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sendGAEvent = vi.hoisted(() => vi.fn());
vi.mock('@next/third-parties/google', () => ({ sendGAEvent }));

async function loadWith(id: string) {
  vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', id);
  vi.resetModules();
  return import('./analytics');
}

describe('track', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    sendGAEvent.mockClear();
  });

  it('does nothing until a measurement ID is set', async () => {
    const { track } = await loadWith('');
    track('sign_up');
    expect(sendGAEvent).not.toHaveBeenCalled();
  });

  it('sends the event and its details once it is set', async () => {
    const { track } = await loadWith('G-TEST');
    track('generate_lead', { form: 'contact' });
    expect(sendGAEvent).toHaveBeenCalledWith('event', 'generate_lead', { form: 'contact' });
  });

  it('does nothing on the server', async () => {
    vi.stubGlobal('window', undefined);
    const { track } = await loadWith('G-TEST');
    track('sign_up');
    expect(sendGAEvent).not.toHaveBeenCalled();
  });
});
