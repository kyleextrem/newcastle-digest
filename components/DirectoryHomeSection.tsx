import { DirectoryLink } from '@/components/DirectoryLink';
import { DirectorySearchForm } from '@/components/DirectorySearchForm';
import { DIRECTORY_HOME_CATEGORIES, DIRECTORY_URLS } from '@/lib/directory';

export function DirectoryHomeSection() {
  return (
    <section className="px-4 py-16 sm:px-6 md:px-8 md:py-24" aria-labelledby="directory-home-heading">
      <div className="container mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
              Directory
            </p>
            <h2
              id="directory-home-heading"
              className="mt-4 font-sans-main text-4xl font-black uppercase tracking-tighter leading-[0.9] text-[#251f18] md:text-5xl lg:text-6xl"
            >
              Discover Newcastle businesses
            </h2>
            <p className="mt-5 max-w-xl font-sans-main text-lg leading-relaxed text-[#251f18]/60">
              Find a café for Saturday morning, a local tradie or a vet close to home. The Newcastle
              Digest Directory is a guide to businesses across Newcastle and Lake Macquarie.
            </p>
          </div>
          <div className="lg:pb-1">
            <DirectorySearchForm placement="homepage_search" />
          </div>
        </div>

        <div className="mt-10 border-t border-[#251f18]/10 pt-8">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#251f18]/45">
            Popular categories
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            {DIRECTORY_HOME_CATEGORIES.map((category) => (
              <li key={category.href}>
                <DirectoryLink
                  href={category.href}
                  placement="homepage_category"
                  destination={category.href}
                  className="font-sans-main text-lg text-[#251f18] underline decoration-[#849bff] underline-offset-4 transition-opacity hover:opacity-70"
                >
                  {category.name}
                </DirectoryLink>
              </li>
            ))}
            <li>
              <DirectoryLink
                href={DIRECTORY_URLS.categories}
                placement="homepage_all_categories"
                className="font-sans-main text-lg text-[#849bff] underline decoration-[#849bff] underline-offset-4 transition-opacity hover:opacity-70"
              >
                All categories
              </DirectoryLink>
            </li>
          </ul>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <DirectoryLink
            href={DIRECTORY_URLS.home}
            placement="homepage_browse"
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#251f18] px-8 py-4 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#849bff]"
          >
            Browse all businesses
            <span aria-hidden="true">→</span>
          </DirectoryLink>
          <p className="max-w-md font-sans-main text-base leading-relaxed text-[#251f18]/60">
            Run a local business?{' '}
            <DirectoryLink
              href={DIRECTORY_URLS.addBusiness}
              placement="homepage_list"
              className="text-[#251f18] underline decoration-[#849bff] underline-offset-4 hover:opacity-70"
            >
              List your business
            </DirectoryLink>{' '}
            or{' '}
            <DirectoryLink
              href={DIRECTORY_URLS.claimBusiness}
              placement="homepage_claim"
              className="text-[#251f18] underline decoration-[#849bff] underline-offset-4 hover:opacity-70"
            >
              claim your listing
            </DirectoryLink>{' '}
            for free.
          </p>
        </div>
      </div>
    </section>
  );
}
