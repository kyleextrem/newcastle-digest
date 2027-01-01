import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  emailFromSearchParams,
  extractSubscribeEmail,
  isBeehiivSubscribeSuccess,
  thankYouAssignUrl,
} from './beehiiv-subscribe-success';

describe('extractSubscribeEmail', () => {
  it('reads common beehiiv payload shapes', () => {
    assert.equal(extractSubscribeEmail({ email: 'Ada@Example.com' }), 'ada@example.com');
    assert.equal(
      extractSubscribeEmail({ subscriber_email: 'bob@example.com' }),
      'bob@example.com',
    );
    assert.equal(
      extractSubscribeEmail({ data: { email: 'cara@example.com' } }),
      'cara@example.com',
    );
  });

  it('returns null when the payload has no address', () => {
    assert.equal(extractSubscribeEmail({ type: 'subscribe_success' }), null);
    assert.equal(extractSubscribeEmail('subscription success'), null);
  });
});

describe('isBeehiivSubscribeSuccess', () => {
  it('requires both subscribe and success signals', () => {
    assert.equal(isBeehiivSubscribeSuccess({ message: 'subscribe success' }), true);
    assert.equal(isBeehiivSubscribeSuccess({ message: 'subscription confirmed' }), true);
    assert.equal(isBeehiivSubscribeSuccess({ message: 'hello success' }), false);
    assert.equal(isBeehiivSubscribeSuccess({ message: 'subscribe started' }), false);
  });
});

describe('thankYouAssignUrl', () => {
  it('always returns a thank-you URL so iframe fallbacks still navigate', () => {
    assert.equal(thankYouAssignUrl('homepage', null), '/thank-you?src=homepage');
    assert.equal(thankYouAssignUrl('homepage', 'ada@example.com'), '/thank-you?src=homepage');
  });
});

describe('emailFromSearchParams', () => {
  it('prefers explicit email params then any address-like value', () => {
    const params = new URLSearchParams(
      'src=homepage&ref=ada@example.com&utm_campaign=meta',
    );
    assert.equal(emailFromSearchParams(params), 'ada@example.com');

    const explicit = new URLSearchParams('email=Bob@Example.com&ref=other@example.com');
    assert.equal(emailFromSearchParams(explicit), 'bob@example.com');
  });

  it('returns null when no address is present', () => {
    assert.equal(emailFromSearchParams(new URLSearchParams('src=homepage')), null);
  });
});
