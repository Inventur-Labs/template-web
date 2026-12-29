import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Command = [name: string, ...rest: unknown[]];

const PRIVATE = 'email=ada%40example.com&token=abc123&q=back+pain';

function visit(address: string, referrer = '') {
  const window: { location: { href: string }; dataLayer?: IArguments[] } = {
    location: { href: address },
  };
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', { referrer });
  return {
    goTo: (next: string) => {
      window.location.href = next;
    },
    /** Every command given to Google so far. */
    sent: () =>
      (window.dataLayer ?? []).map((command) => Array.from(command)) as unknown as Command[],
  };
}

async function loadWith(id: string) {
  vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', id);
  vi.resetModules();
  return import('./analytics');
}

beforeEach(() => {
  vi.unstubAllGlobals();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('pageAddress', () => {
  it('drops the query and the fragment', async () => {
    const { pageAddress } = await loadWith('G-TEST');
    expect(pageAddress(`https://example.com/reset?${PRIVATE}#access_token=abc`)).toBe(
      'https://example.com/reset',
    );
  });

  it('keeps campaign tags and nothing else', async () => {
    const { pageAddress } = await loadWith('G-TEST');
    expect(
      pageAddress(`https://example.com/?utm_source=news&${PRIVATE}&gclid=Xy1&utm_campaign=spring`),
    ).toBe('https://example.com/?utm_source=news&utm_campaign=spring&gclid=Xy1');
  });
});

describe('trackPageView', () => {
  it('does nothing until a measurement ID is set', async () => {
    const page = visit('https://example.com/');
    const { trackPageView } = await loadWith('');
    trackPageView();
    expect(page.sent()).toEqual([]);
  });

  it('gives Google clean addresses before the first page view, and turns its own off', async () => {
    const page = visit(
      `https://example.com/book?${PRIVATE}`,
      `https://example.com/find?${PRIVATE}`,
    );
    const { trackPageView } = await loadWith('G-TEST');
    trackPageView();

    const clean = {
      page_location: 'https://example.com/book',
      page_referrer: 'https://example.com/find',
    };
    expect(page.sent()).toEqual([
      ['js', expect.any(Date)],
      ['set', clean],
      ['config', 'G-TEST', { ...clean, send_page_view: false }],
      ['event', 'page_view', clean],
    ]);
  });

  it('sends clean addresses when the visitor moves to another page', async () => {
    const page = visit(`https://example.com/?utm_source=news&${PRIVATE}`);
    const { trackPageView } = await loadWith('G-TEST');
    trackPageView();
    page.goTo(`https://example.com/thanks?${PRIVATE}`);
    trackPageView();

    const clean = {
      page_location: 'https://example.com/thanks',
      page_referrer: 'https://example.com/',
    };
    expect(page.sent().slice(4)).toEqual([
      ['set', clean],
      ['event', 'page_view', clean],
    ]);
  });

  it('counts a page once when only its query changes', async () => {
    const page = visit('https://example.com/shop');
    const { trackPageView } = await loadWith('G-TEST');
    trackPageView();
    page.goTo(`https://example.com/shop?${PRIVATE}`);
    trackPageView();
    expect(page.sent().filter(([, name]) => name === 'page_view')).toHaveLength(1);
  });
});

describe('track', () => {
  it('does nothing until a measurement ID is set', async () => {
    const page = visit('https://example.com/');
    const { track } = await loadWith('');
    track('sign_up');
    expect(page.sent()).toEqual([]);
  });

  it('sends the event and its details once it is set', async () => {
    const page = visit('https://example.com/');
    const { track } = await loadWith('G-TEST');
    track('generate_lead', { form: 'contact' });
    expect(page.sent().at(-1)).toEqual(['event', 'generate_lead', { form: 'contact' }]);
  });

  it('cleans the address first, even when it runs before the page view', async () => {
    const page = visit(`https://example.com/book?${PRIVATE}`);
    const { track, trackPageView } = await loadWith('G-TEST');
    track('login');
    trackPageView();
    expect(page.sent().map(([name, detail]) => (name === 'event' ? detail : name))).toEqual([
      'js',
      'set',
      'config',
      'login',
      'page_view',
    ]);
    expect(JSON.stringify(page.sent())).not.toMatch(/ada|abc123|back/);
  });

  it('does nothing on the server', async () => {
    vi.stubGlobal('window', undefined);
    const { track, trackPageView } = await loadWith('G-TEST');
    expect(() => {
      track('sign_up');
      trackPageView();
    }).not.toThrow();
  });
});
