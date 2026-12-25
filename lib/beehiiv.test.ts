import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  BeehiivApiError,
  backoffMsForBeehiivAttempt,
  configureBeehiivClientForTests,
  getPublicEditionBySlug,
  isPublicWebEdition,
  isRetryableBeehiivStatus,
  listPublicEditions,
  type BeehiivPost,
} from './beehiiv';

const PUBLICATION_ID = 'pub_00000000-0000-0000-0000-000000000000';
const API_KEY = 'test-beehiiv-key';
const SLUG = 'newcastle-digest-18-december';

const originalFetch = globalThis.fetch;
const originalKey = process.env.BEEHIIV_API_KEY;
const originalPublication = process.env.BEEHIIV_PUBLICATION_ID;

type CapturedCall = {
  url: string;
  method: string;
};

function confirmedPost(overrides: Partial<BeehiivPost> = {}): BeehiivPost {
  return {
    id: 'post_1',
    title: 'Newcastle Digest | 18 December',
    slug: SLUG,
    web_url: `https://www.newcastledigest.com/p/${SLUG}`,
    status: 'confirmed',
    platform: 'both',
    audience: 'free',
    publish_date: Math.floor(Date.now() / 1000) - 86_400,
    preview_text: 'This week in Newcastle',
    content: {
      free: {
        web: '<html><body><div id="content-blocks"><p>Hello Newcastle</p></div></body></html>',
      },
    },
    ...overrides,
  };
}

function postsResponse(posts: BeehiivPost[], totalPages = 1) {
  return JSON.stringify({
    data: posts,
    limit: 100,
    page: 1,
    total_results: posts.length,
    total_pages: totalPages,
  });
}

function installFetch(
  respond: (
    call: CapturedCall,
    attemptIndex: number,
  ) => { status: number; body: string; headers?: Record<string, string> },
): CapturedCall[] {
  const calls: CapturedCall[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const call: CapturedCall = {
      url: String(input),
      method: init?.method ?? 'GET',
    };
    const attemptIndex = calls.length;
    calls.push(call);
    const response = respond(call, attemptIndex);
    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
        ...(response.headers ?? {}),
      },
    });
  }) as typeof fetch;
  return calls;
}

function withCredentials() {
  process.env.BEEHIIV_API_KEY = API_KEY;
  process.env.BEEHIIV_PUBLICATION_ID = PUBLICATION_ID;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.BEEHIIV_API_KEY;
  else process.env.BEEHIIV_API_KEY = originalKey;
  if (originalPublication === undefined) delete process.env.BEEHIIV_PUBLICATION_ID;
  else process.env.BEEHIIV_PUBLICATION_ID = originalPublication;
});

describe('isRetryableBeehiivStatus', () => {
  it('treats rate limits, timeouts, and 5xx as retryable', () => {
    for (const status of [408, 425, 429, 500, 502, 503, 504, null, undefined]) {
      assert.equal(isRetryableBeehiivStatus(status), true);
    }
  });

  it('does not retry ordinary client errors', () => {
    for (const status of [400, 401, 403, 404]) {
      assert.equal(isRetryableBeehiivStatus(status), false);
    }
  });
});

describe('backoffMsForBeehiivAttempt', () => {
  it('honours Retry-After seconds, including zero for fast tests', () => {
    assert.equal(backoffMsForBeehiivAttempt(0, '0'), 0);
    assert.equal(backoffMsForBeehiivAttempt(0, '2'), 2000);
  });
});

describe('getPublicEditionBySlug', () => {
  it('returns null when Beehiiv is not configured without calling fetch', async () => {
    delete process.env.BEEHIIV_API_KEY;
    delete process.env.BEEHIIV_PUBLICATION_ID;
    let called = false;
    globalThis.fetch = (async () => {
      called = true;
      return new Response('{}', { status: 200 });
    }) as typeof fetch;

    assert.equal(await getPublicEditionBySlug(SLUG), null);
    assert.equal(called, false);
  });

  it('returns null for a successful empty Beehiiv response (genuine miss)', async () => {
    withCredentials();
    const calls = installFetch(() => ({ status: 200, body: postsResponse([]) }));

    assert.equal(await getPublicEditionBySlug(SLUG), null);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /slugs%5B%5D=newcastle-digest-18-december|slugs\[\]=newcastle-digest-18-december/);
  });

  it('returns the edition when Beehiiv finds a matching public post', async () => {
    withCredentials();
    installFetch(() => ({ status: 200, body: postsResponse([confirmedPost()]) }));

    const edition = await getPublicEditionBySlug(SLUG);
    assert.ok(edition);
    assert.equal(edition.slug, SLUG);
    assert.match(edition.html, /Hello Newcastle/);
  });

  it('throws BeehiivApiError on rate limits instead of returning null', async () => {
    withCredentials();
    const restore = configureBeehiivClientForTests({
      maxAttempts: 2,
      sleep: async () => undefined,
    });

    try {
      installFetch(() => ({
        status: 429,
        body: JSON.stringify({ message: 'Too Many Requests' }),
        headers: { 'retry-after': '0' },
      }));

      await assert.rejects(
        () => getPublicEditionBySlug(SLUG),
        (error: unknown) => {
          assert.ok(error instanceof BeehiivApiError);
          assert.equal(error.status, 429);
          assert.equal(error.retryable, true);
          return true;
        },
      );
    } finally {
      restore();
    }
  });

  it('retries retryable Beehiiv failures then succeeds', async () => {
    withCredentials();
    const restore = configureBeehiivClientForTests({
      maxAttempts: 3,
      sleep: async () => undefined,
    });

    try {
      const calls = installFetch((_call, attemptIndex) => {
        if (attemptIndex < 2) {
          return {
            status: 503,
            body: JSON.stringify({ message: 'Unavailable' }),
            headers: { 'retry-after': '0' },
          };
        }
        return { status: 200, body: postsResponse([confirmedPost()]) };
      });

      const edition = await getPublicEditionBySlug(SLUG);
      assert.ok(edition);
      assert.equal(edition.slug, SLUG);
      assert.equal(calls.length, 3);
    } finally {
      restore();
    }
  });

  it('does not retry non-retryable Beehiiv client errors', async () => {
    withCredentials();
    const restore = configureBeehiivClientForTests({
      maxAttempts: 4,
      sleep: async () => undefined,
    });

    try {
      const calls = installFetch(() => ({
        status: 401,
        body: JSON.stringify({ message: 'Unauthorized' }),
      }));

      await assert.rejects(() => getPublicEditionBySlug(SLUG), BeehiivApiError);
      assert.equal(calls.length, 1);
    } finally {
      restore();
    }
  });

  it('returns null for a non-public post that Beehiiv still returns', async () => {
    withCredentials();
    installFetch(() => ({
      status: 200,
      body: postsResponse([confirmedPost({ audience: 'premium', enforce_gated_content: true })]),
    }));

    assert.equal(await getPublicEditionBySlug(SLUG), null);
  });
});

describe('listPublicEditions', () => {
  it('returns an empty list when Beehiiv is not configured', async () => {
    delete process.env.BEEHIIV_API_KEY;
    delete process.env.BEEHIIV_PUBLICATION_ID;
    assert.deepEqual(await listPublicEditions(), []);
  });

  it('throws when a posts page request is rate-limited', async () => {
    withCredentials();
    const restore = configureBeehiivClientForTests({
      maxAttempts: 1,
      sleep: async () => undefined,
    });

    try {
      installFetch(() => ({
        status: 429,
        body: JSON.stringify({ message: 'Too Many Requests' }),
        headers: { 'retry-after': '0' },
      }));

      await assert.rejects(() => listPublicEditions(), BeehiivApiError);
    } finally {
      restore();
    }
  });

  it('lists only public web editions from a successful page', async () => {
    withCredentials();
    installFetch(() => ({
      status: 200,
      body: postsResponse([
        confirmedPost(),
        confirmedPost({
          id: 'post_hidden',
          slug: 'draft-only',
          status: 'draft',
        }),
      ]),
    }));

    const editions = await listPublicEditions();
    assert.equal(editions.length, 1);
    assert.equal(editions[0].slug, SLUG);
  });
});

describe('isPublicWebEdition', () => {
  it('rejects email-only, premium, gated, and future posts', () => {
    assert.equal(isPublicWebEdition(confirmedPost()), true);
    assert.equal(isPublicWebEdition(confirmedPost({ platform: 'email' })), false);
    assert.equal(isPublicWebEdition(confirmedPost({ audience: 'premium' })), false);
    assert.equal(isPublicWebEdition(confirmedPost({ enforce_gated_content: true })), false);
    assert.equal(
      isPublicWebEdition(
        confirmedPost({ publish_date: Math.floor(Date.now() / 1000) + 86_400 }),
      ),
      false,
    );
  });
});
