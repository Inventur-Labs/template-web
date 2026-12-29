/**
 * Google Analytics 4. Off until NEXT_PUBLIC_GA_MEASUREMENT_ID is set (ADR-002).
 *
 * Page views are automatic. Use the same event names in every project so
 * reports line up, and mark the first four as key events in GA4:
 *
 *   generate_lead   a contact, quote or booking form was sent
 *   sign_up         an account was created
 *   purchase        an order or subscription was paid
 *   click_call      a phone link was tapped
 *   login           someone signed in
 *
 * Never send names, emails, phone numbers, health details or anything a
 * person typed: Google's terms forbid personal information. Addresses count
 * too, so Google gets them without their query string (pageAddress).
 */
export const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';

type EventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

// What a campaign link adds, and nothing a visitor typed. Google needs these
// to tell which ad or newsletter brought someone.
const CAMPAIGN_KEYS = [
  'utm_id',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'dclid',
  'gbraid',
  'wbraid',
];

/** The page's address as Google may see it: campaign tags stay, the rest of the query goes. */
export function pageAddress(href: string): string {
  return cleanAddress(href, CAMPAIGN_KEYS);
}

/** Where the visitor came from, with no query at all. Empty when there is nowhere. */
export function referrerAddress(href: string): string {
  return cleanAddress(href, []);
}

function cleanAddress(href: string, keep: string[]): string {
  if (!URL.canParse(href)) return '';
  const url = new URL(href);
  const kept = new URLSearchParams();
  for (const key of keep) {
    const value = url.searchParams.get(key);
    if (value) kept.set(key, value);
  }
  url.search = kept.toString();
  url.hash = '';
  return url.href;
}

/** Sends an event from a client component. Does nothing while analytics is off. */
export function track(event: string, params: EventParams = {}): void {
  if (!gaMeasurementId || typeof window === 'undefined') return;
  describePage();
  gtag('event', event, params);
}

let viewed = '';

/** Counts a page view, once per address. Called by the GoogleAnalytics component. */
export function trackPageView(): void {
  if (!gaMeasurementId || typeof window === 'undefined') return;
  const page = describePage();
  if (page.page_location === viewed) return;
  viewed = page.page_location;
  gtag('event', 'page_view', page);
}

let page = { page_location: '', page_referrer: '' };

/**
 * Tells Google which page this is before anything is sent about it. Left to
 * itself, gtag.js reads the full address and referrer from the browser.
 */
function describePage() {
  const address = pageAddress(window.location.href);
  if (address === page.page_location) return page;

  const first = page.page_location === '';
  page = {
    page_location: address,
    page_referrer: referrerAddress(first ? document.referrer : page.page_location),
  };
  if (first) gtag('js', new Date());
  gtag('set', page);
  if (first) gtag('config', gaMeasurementId, { ...page, send_page_view: false });
  return page;
}

/** Google's own snippet: gtag.js only reads `arguments` objects, not arrays. */
function gtag(..._command: unknown[]): void {
  window.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}
