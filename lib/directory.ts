export const DIRECTORY_ORIGIN = 'https://directory.newcastledigest.com';

export const DIRECTORY_URLS = {
  home: DIRECTORY_ORIGIN,
  categories: `${DIRECTORY_ORIGIN}/categories`,
  suburbs: `${DIRECTORY_ORIGIN}/suburbs`,
  search: `${DIRECTORY_ORIGIN}/search`,
  addBusiness: `${DIRECTORY_ORIGIN}/add-business`,
  claimBusiness: `${DIRECTORY_ORIGIN}/add-business?intent=claim`,
  getFeatured: `${DIRECTORY_ORIGIN}/get-featured`,
} as const;

/** Free add/claim listing page with thank-you attribution. */
export function directoryThankYouListingUrl(): string {
  const url = new URL(DIRECTORY_URLS.addBusiness);
  url.searchParams.set('utm_source', 'newcastledigest');
  url.searchParams.set('utm_medium', 'thank_you');
  url.searchParams.set('utm_campaign', 'directory');
  return url.toString();
}

export const DIRECTORY_HOME_CATEGORIES = [
  { name: 'Eat & Drink', href: `${DIRECTORY_ORIGIN}/industry/eat-drink` },
  { name: 'Things to Do', href: `${DIRECTORY_ORIGIN}/industry/things-to-do` },
  { name: 'Home & Trades', href: `${DIRECTORY_ORIGIN}/industry/home-trades` },
  { name: 'Health & Fitness', href: `${DIRECTORY_ORIGIN}/industry/health-fitness` },
  { name: 'Pets', href: `${DIRECTORY_ORIGIN}/industry/pets` },
  { name: 'Cafés', href: `${DIRECTORY_ORIGIN}/search?q=cafes` },
] as const;

export type DirectoryBusinessRef = {
  _key?: string;
  name?: string | null;
  category?: string | null;
  suburb?: string | null;
  profileUrl?: string | null;
};

export type ResolvedDirectoryBusiness = {
  key: string;
  name: string;
  category?: string;
  suburb?: string;
  profileUrl: string;
};

const BUSINESS_PATH = /^\/business\/[a-z0-9]+(?:-[a-z0-9]+)*\/?$/i;

export function directorySearchUrl(query: string): string {
  const trimmed = query.trim();
  if (!trimmed) return DIRECTORY_URLS.home;
  const url = new URL(DIRECTORY_URLS.search);
  url.searchParams.set('q', trimmed);
  return url.toString();
}

export function isDirectoryUrl(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === 'https:' && url.hostname === 'directory.newcastledigest.com';
  } catch {
    return false;
  }
}

export function isDirectoryBusinessUrl(href: string): boolean {
  if (!isDirectoryUrl(href)) return false;
  try {
    const url = new URL(href);
    return BUSINESS_PATH.test(url.pathname);
  } catch {
    return false;
  }
}

export function resolveDirectoryBusinesses(
  businesses: DirectoryBusinessRef[] | null | undefined,
): ResolvedDirectoryBusiness[] {
  if (!businesses?.length) return [];

  const resolved: ResolvedDirectoryBusiness[] = [];
  const seen = new Set<string>();

  for (const [index, business] of businesses.entries()) {
    const name = business.name?.trim();
    const profileUrl = business.profileUrl?.trim();
    if (!name || !profileUrl || !isDirectoryBusinessUrl(profileUrl)) continue;
    if (seen.has(profileUrl)) continue;
    seen.add(profileUrl);
    resolved.push({
      key: business._key || `${profileUrl}-${index}`,
      name,
      category: business.category?.trim() || undefined,
      suburb: business.suburb?.trim() || undefined,
      profileUrl,
    });
  }

  return resolved;
}
