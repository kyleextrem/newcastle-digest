/**
 * POST /api/beehiiv/subscribe
 * Creates a beehiiv subscription from an on-site form, then the client
 * redirects to /thank-you with the email already in sessionStorage.
 * Body: { email, location?, utm_source?, utm_medium?, utm_campaign?, utm_term?, utm_content?, referring_site? }
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import {
  createBeehiivHttpClient,
  createBeehiivSubscription,
  parseSubscribeRequest,
} from '@/lib/beehiiv-subscribe';
import { clientIp, rateLimit } from '@/lib/rate-limit';

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const parsed = parseSubscribeRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  const limited = rateLimit({
    key: `beehiiv-subscribe:${clientIp(request)}`,
    limit: 8,
    windowMs: 60_000,
  });
  if (!limited.ok) {
    return json({ error: 'Too many requests. Try again shortly.' }, 429);
  }

  // Local / preview verification only. Never set this in production.
  if (process.env.BEEHIIV_SUBSCRIBER_MOCK === '1') {
    return json({ ok: true, mocked: true, alreadySubscribed: false }, 200);
  }

  const apiKey = process.env.BEEHIIV_API_KEY?.trim();
  const publicationId = process.env.BEEHIIV_PUBLICATION_ID?.trim();
  if (!apiKey || !publicationId) {
    return json({ error: 'Server configuration error' }, 500);
  }

  const result = await createBeehiivSubscription(
    {
      publicationId,
      email: parsed.email,
      attribution: parsed.attribution,
      sendWelcomeEmail: true,
    },
    createBeehiivHttpClient(apiKey),
  );

  if (!result.ok) return json({ error: result.error }, result.status);
  return json({ ok: true, alreadySubscribed: result.alreadySubscribed }, 200);
}
