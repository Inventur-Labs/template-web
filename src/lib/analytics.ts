import { sendGAEvent } from '@next/third-parties/google';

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
 * person typed: Google's terms forbid personal information.
 */
export const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';

type EventParams = Record<string, string | number | boolean>;

/** Sends an event from a client component. Does nothing while analytics is off. */
export function track(event: string, params: EventParams = {}): void {
  if (!gaMeasurementId || typeof window === 'undefined') return;
  sendGAEvent('event', event, params);
}
