import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createBeehiivSubscription,
  parseSubscribeRequest,
  type SubscribeAttribution,
} from './beehiiv-subscribe';
import type { BeehiivCall, BeehiivClient, BeehiivResult } from './beehiiv-subscriber';

const PUBLICATION_ID = 'pub_00000000-0000-0000-0000-000000000000';
const EMAIL = 'ada@example.com';

const ATTRIBUTION: SubscribeAttribution = {
  location: 'homepage',
  utmSource: 'newcastledigest',
  utmMedium: 'website',
  utmCampaign: 'homepage',
  referringSite: 'https://www.newcastledigest.com/',
};

function recordingClient(
  respond: (call: BeehiivCall) => BeehiivResult,
): BeehiivClient & { calls: BeehiivCall[] } {
  const calls: BeehiivCall[] = [];
  const client: BeehiivClient & { calls: BeehiivCall[] } = async (call) => {
    calls.push(call);
    return respond(call);
  };
  client.calls = calls;
  return client;
}

describe('parseSubscribeRequest', () => {
  it('normalises email and keeps page attribution', () => {
    const parsed = parseSubscribeRequest({
      email: '  Ada@Example.com ',
      location: 'homepage',
      utm_source: 'instagram',
      utm_medium: 'social',
      utm_campaign: 'spring',
      utm_term: 'newcastle',
      utm_content: 'hero',
      referring_site: 'https://instagram.com/',
    });

    assert.deepEqual(parsed, {
      ok: true,
      email: EMAIL,
      attribution: {
        location: 'homepage',
        utmSource: 'instagram',
        utmMedium: 'social',
        utmCampaign: 'spring',
        utmTerm: 'newcastle',
        utmContent: 'hero',
        referringSite: 'https://instagram.com/',
      },
    });
  });

  it('rejects an invalid email before calling beehiiv', () => {
    assert.deepEqual(parseSubscribeRequest({ email: 'not-an-email' }), {
      ok: false,
      error: 'A valid email is required',
    });
  });
});

describe('createBeehiivSubscription', () => {
  it('posts a create-subscription payload with UTM attribution', async () => {
    const client = recordingClient(() => ({
      ok: true,
      status: 201,
      body: { data: { id: 'sub_1', email: EMAIL } },
    }));

    const result = await createBeehiivSubscription(
      {
        publicationId: PUBLICATION_ID,
        email: EMAIL,
        attribution: ATTRIBUTION,
        sendWelcomeEmail: true,
      },
      client,
    );

    assert.deepEqual(result, { ok: true, status: 201, alreadySubscribed: false });
    assert.equal(client.calls.length, 1);
    assert.equal(client.calls[0].method, 'POST');
    assert.equal(client.calls[0].path, `/publications/${PUBLICATION_ID}/subscriptions`);
    assert.deepEqual(client.calls[0].body, {
      email: EMAIL,
      reactivate_existing: false,
      send_welcome_email: true,
      double_opt_override: 'not_set',
      utm_source: 'newcastledigest',
      utm_medium: 'website',
      utm_campaign: 'homepage',
      referring_site: 'https://www.newcastledigest.com/',
    });
  });

  it('treats an already-subscribed beehiiv response as success', async () => {
    const client = recordingClient(() => ({
      ok: false,
      status: 400,
      body: { errors: [{ message: 'Subscription already exists' }] },
    }));

    const result = await createBeehiivSubscription(
      {
        publicationId: PUBLICATION_ID,
        email: EMAIL,
        attribution: ATTRIBUTION,
      },
      client,
    );

    assert.deepEqual(result, { ok: true, status: 200, alreadySubscribed: true });
  });

  it('does not call beehiiv when the publication id is unsafe', async () => {
    const client = recordingClient(() => {
      throw new Error('should not call beehiiv');
    });

    const result = await createBeehiivSubscription(
      {
        publicationId: '../evil',
        email: EMAIL,
        attribution: ATTRIBUTION,
      },
      client,
    );

    assert.deepEqual(result, {
      ok: false,
      status: 500,
      error: 'Server configuration error',
    });
    assert.equal(client.calls.length, 0);
  });
});
