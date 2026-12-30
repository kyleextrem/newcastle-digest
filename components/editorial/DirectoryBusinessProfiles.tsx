import { DirectoryLink } from '@/components/DirectoryLink';
import {
  resolveDirectoryBusinesses,
  type DirectoryBusinessRef,
} from '@/lib/directory';

export function DirectoryBusinessProfiles({
  businesses,
  placement = 'journal_article',
}: {
  businesses?: DirectoryBusinessRef[] | null;
  placement?: string;
}) {
  const items = resolveDirectoryBusinesses(businesses);
  if (items.length === 0) return null;

  return (
    <aside
      className="mx-auto mt-12 max-w-3xl border-t border-[#251f18]/10 pt-8"
      aria-labelledby="directory-business-heading"
    >
      <p
        id="directory-business-heading"
        className="font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]"
      >
        In the Directory
      </p>
      <ul className="mt-5 divide-y divide-[#251f18]/10 border-y border-[#251f18]/10">
        {items.map((business) => {
          const meta = [business.category, business.suburb].filter(Boolean).join(' · ');
          return (
            <li key={business.key} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="font-sans-main text-xl font-black tracking-tight text-[#251f18]">
                  {business.name}
                </p>
                {meta ? (
                  <p className="mt-1 font-sans-main text-sm text-[#251f18]/55">{meta}</p>
                ) : null}
              </div>
              <DirectoryLink
                href={business.profileUrl}
                placement={placement}
                destination={business.profileUrl}
                className="shrink-0 font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] hover:opacity-70"
              >
                View business profile →
              </DirectoryLink>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
