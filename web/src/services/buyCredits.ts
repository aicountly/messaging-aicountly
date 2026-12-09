/**
 * "Buy AI credits". When today's AI allowance is used up and buying AI credits would let the
 * person carry on, the API's error carries
 *
 *   {"error":{"code":"ai_unavailable","details":{"buy_url":"https://manage.aicountly.com/billing?tab=credits"}}}
 *
 * and the web shows a "Buy AI credits" link beside the message (Manage → Plans & billing → AI
 * credits; the company owner buys them). Only an https address is accepted: anything else shows no
 * link at all. Pure: no imports.
 */

/** The buy link from an API error's details, or null when there is none to show. */
export function buyCreditsUrl(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) return null
  const details = (error as { details?: unknown }).details
  if (typeof details !== 'object' || details === null) return null
  const raw = (details as Record<string, unknown>).buy_url
  if (typeof raw !== 'string' || raw === '' || raw.length > 300) return null
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' && url.username === '' && url.password === '' ? url.href : null
  } catch {
    return null
  }
}
