import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { POST } from './route';

const PUBLICATION_ID = 'pub_00000000-0000-0000-0000-000000000000';
const API_KEY = 'test-beehiiv-key';
const EMAIL = 'ada@example.com';

type CapturedCall = {
  url: string;
  method: string;
  body: string | undefined;
  authorization: string | null;
};

const originalFetch = globalThis.fetch;
const originalKey = process.env.BEEHIIV_API_KEY;
const originalPublication = process.env.BEEHIIV_PUBLICATION_ID;
const originalMock = process.env.BEEHIIV_SUBSCRIBER_MOCK;

function installFetch(
  respond: (call: CapturedCall) => { status: number; body: string },
): CapturedCall[] {
  const calls: CapturedCall[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call: CapturedCall = {
      url: String(input),
      method: init?.method ?? 'GET',
      body: typeof init?.body === 'string' ? init.body : undefined,
      authorization: new Headers(init?.headers).get('authorization'),
    };
    calls.push(call);
    const response = respond(call);
    return new Response(response.body, {
      status: response.status,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;
  return calls;
}

function post(body: unknown) {
  return POST(
    new Request('https://www.newcastledigest.com/api/beehiiv/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': `203.0.113.${Math.floor(Math.random() * 200) + 1}`,
      },
      body: JSON.stringify(body),
    }),
  );
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.BEEHIIV_API_KEY;
  else process.env.BEEHIIV_API_KEY = originalKey;
  if (originalPublication === undefined) delete process.env.BEEHIIV_PUBLICATION_ID;
  else process.env.BEEHIIV_PUBLICATION_ID = originalPublication;
  if (originalMock === undefined) delete process.env.BEEHIIV_SUBSCRIBER_MOCK;
  else process.env.BEEHIIV_SUBSCRIBER_MOCK = originalMock;
});

describe('POST /api/beehiiv/subscribe', () => {
  it('creates a subscription and returns ok', async () => {
    process.env.BEEHIIV_API_KEY = API_KEY;
    process.env.BEEHIIV_PUBLICATION_ID = PUBLICATION_ID;
    delete process.env.BEEHIIV_SUBSCRIBER_MOCK;

    const calls = installFetch(() => ({
      status: 201,
      body: JSON.stringify({ data: { id: 'sub_1', email: EMAIL } }),
    }));

    const response = await post({
      email: '  Ada@Example.com  ',
      location: 'homepage',
      utm_source: 'newcastledigest',
      utm_medium: 'website',
      utm_campaign: 'homepage',
    });
    const payload = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(payload, { ok: true, alreadySubscribed: false });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[0].authorization, `Bearer ${API_KEY}`);
    assert.equal(
      calls[0].url,
      `https://api.beehiiv.com/v2/publications/${PUBLICATION_ID}/subscriptions`,
    );
  });

  it('rejects an invalid email before calling beehiiv', async () => {
    process.env.BEEHIIV_API_KEY = API_KEY;
    process.env.BEEHIIV_PUBLICATION_ID = PUBLICATION_ID;
    delete process.env.BEEHIIV_SUBSCRIBER_MOCK;
    const calls = installFetch(() => {
      throw new Error('should not call beehiiv');
    });

    const response = await post({ email: 'nope' });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'A valid email is required' });
    assert.equal(calls.length, 0);
  });

  it('does not call beehiiv when the server is not configured', async () => {
    delete process.env.BEEHIIV_API_KEY;
    delete process.env.BEEHIIV_PUBLICATION_ID;
    delete process.env.BEEHIIV_SUBSCRIBER_MOCK;
    const calls = installFetch(() => {
      throw new Error('should not call beehiiv');
    });

    const response = await post({ email: EMAIL, location: 'homepage' });
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Server configuration error' });
    assert.equal(calls.length, 0);
  });

  it('serves a local mock without calling beehiiv when mock mode is on', async () => {
    delete process.env.BEEHIIV_API_KEY;
    delete process.env.BEEHIIV_PUBLICATION_ID;
    process.env.BEEHIIV_SUBSCRIBER_MOCK = '1';
    const calls = installFetch(() => {
      throw new Error('should not call beehiiv');
    });

    const response = await post({ email: EMAIL, location: 'homepage' });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      ok: true,
      mocked: true,
      alreadySubscribed: false,
    });
    assert.equal(calls.length, 0);
  });
});
