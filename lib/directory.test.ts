import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DIRECTORY_URLS,
  directorySearchUrl,
  directoryThankYouListingUrl,
  isDirectoryBusinessUrl,
  isDirectoryUrl,
  resolveDirectoryBusinesses,
} from './directory';

describe('directorySearchUrl', () => {
  it('sends searches to the live Directory search page', () => {
    assert.equal(directorySearchUrl('cafes'), 'https://directory.newcastledigest.com/search?q=cafes');
    assert.equal(
      directorySearchUrl('  dog groomers '),
      'https://directory.newcastledigest.com/search?q=dog+groomers',
    );
  });

  it('falls back to the Directory home when the query is empty', () => {
    assert.equal(directorySearchUrl('   '), DIRECTORY_URLS.home);
  });
});

describe('directoryThankYouListingUrl', () => {
  it('points at the free add/claim page with thank-you UTMs', () => {
    const href = directoryThankYouListingUrl();
    const url = new URL(href);
    assert.equal(url.origin + url.pathname, 'https://directory.newcastledigest.com/add-business');
    assert.equal(url.searchParams.get('utm_source'), 'newcastledigest');
    assert.equal(url.searchParams.get('utm_medium'), 'thank_you');
    assert.equal(url.searchParams.get('utm_campaign'), 'directory');
  });
});

describe('Directory URL checks', () => {
  it('accepts genuine Directory URLs and rejects other hosts', () => {
    assert.equal(isDirectoryUrl(DIRECTORY_URLS.getFeatured), true);
    assert.equal(isDirectoryUrl('https://www.newcastledigest.com/journal'), false);
    assert.equal(isDirectoryBusinessUrl('https://directory.newcastledigest.com/business/autumn-rooms'), true);
    assert.equal(isDirectoryBusinessUrl('https://directory.newcastledigest.com/industry/eat-drink'), false);
    assert.equal(isDirectoryBusinessUrl('https://example.com/business/autumn-rooms'), false);
  });
});

describe('resolveDirectoryBusinesses', () => {
  it('keeps editor-approved profiles and drops incomplete or unrelated links', () => {
    const resolved = resolveDirectoryBusinesses([
      {
        _key: 'one',
        name: 'Autumn Rooms',
        category: 'Cafés',
        suburb: 'Cooks Hill',
        profileUrl: 'https://directory.newcastledigest.com/business/autumn-rooms',
      },
      {
        name: 'Missing URL',
        profileUrl: '',
      },
      {
        name: 'Wrong host',
        profileUrl: 'https://www.newcastledigest.com/business/autumn-rooms',
      },
    ]);

    assert.equal(resolved.length, 1);
    assert.equal(resolved[0]?.name, 'Autumn Rooms');
    assert.equal(resolved[0]?.suburb, 'Cooks Hill');
  });
});
