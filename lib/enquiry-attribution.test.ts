import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  emptyEnquiryAttribution,
  formatEnquiryAttribution,
  parseEnquiryAttribution,
} from './enquiry-attribution';

describe('enquiry attribution', () => {
  it('parses attribution fields and clips overlong values', () => {
    const parsed = parseEnquiryAttribution({
      utmSource: 'facebook',
      utmMedium: 'paid',
      utmCampaign: 'x'.repeat(250),
      utmContent: 'hero',
      utmTerm: 12,
      landingPage: '/advertise?utm_source=facebook',
      referrer: 'https://www.facebook.com/',
    });
    assert.equal(parsed.utmSource, 'facebook');
    assert.equal(parsed.utmMedium, 'paid');
    assert.equal(parsed.utmCampaign.length, 200);
    assert.equal(parsed.utmContent, 'hero');
    assert.equal(parsed.utmTerm, '');
    assert.equal(parsed.landingPage, '/advertise?utm_source=facebook');
    assert.equal(parsed.referrer, 'https://www.facebook.com/');
  });

  it('formats only populated attribution lines', () => {
    const lines = formatEnquiryAttribution({
      ...emptyEnquiryAttribution(),
      utmSource: 'meta',
      utmCampaign: 'spring',
      landingPage: '/advertise',
    });
    assert.deepEqual(lines, [
      'utm_source: meta',
      'utm_campaign: spring',
      'Landing page: /advertise',
    ]);
  });
});
