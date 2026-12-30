'use client';

import { FormEvent, useState } from 'react';
import { DIRECTORY_URLS, directorySearchUrl } from '@/lib/directory';
import { trackDirectoryReferralClick } from '@/lib/analytics';

export function DirectorySearchForm({ placement }: { placement: string }) {
  const [query, setQuery] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const href = directorySearchUrl(query);
    trackDirectoryReferralClick({
      placement,
      destination: href,
      query: query.trim() || undefined,
    });
    window.location.assign(href);
  }

  return (
    <form
      action={DIRECTORY_URLS.search}
      method="get"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
      role="search"
    >
      <label className="sr-only" htmlFor={`${placement}-directory-search`}>
        Search Newcastle businesses
      </label>
      <input
        id={`${placement}-directory-search`}
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Business, service or suburb"
        className="min-w-0 flex-1 rounded-full border border-[#251f18]/15 bg-white px-5 py-3.5 font-sans-main text-base text-[#251f18] outline-none transition-colors placeholder:text-[#251f18]/40 focus:border-[#849bff]"
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-full bg-[#849bff] px-8 py-3.5 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#251f18]"
      >
        Search
      </button>
    </form>
  );
}
