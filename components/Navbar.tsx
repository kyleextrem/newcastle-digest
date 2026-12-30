'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { trackDirectoryReferralClick } from '@/lib/analytics';
import { isDirectoryUrl } from '@/lib/directory';
import { NAV_LINKS, isNavLinkActive } from '@/lib/navigation';

interface NavbarProps {
  scrolled: boolean;
  pathname: string;
}

const navLinkClass = (isDark: boolean, active: boolean) =>
  `relative pb-1.5 whitespace-nowrap text-[10px] font-sans-main font-black uppercase tracking-[0.16em] xl:tracking-[0.18em] transition-colors hover:text-[#849bff] ${
    active && isDark ? 'text-white' : active ? 'text-[#251f18]' : isDark ? 'text-white' : 'text-[#251f18]'
  }`;

function trackIfDirectory(href: string, placement: string) {
  if (!isDirectoryUrl(href)) return;
  trackDirectoryReferralClick({ placement, destination: href });
}

export const Navbar: React.FC<NavbarProps> = ({ scrolled, pathname }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const isDark = pathname === '/contact';

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isDark ? 'bg-[#18181e]/95 text-white' : 'bg-[#faf9f6]/95 text-[#251f18]'} backdrop-blur-md ${scrolled ? 'py-3 md:py-4 shadow-sm' : 'py-5 md:py-6'}`}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 md:px-8 flex justify-between items-center gap-4 md:gap-8">
        <Link
          href="/"
          className="flex-shrink-0 flex items-center cursor-pointer focus:outline-none"
          aria-label="Newcastle Digest home"
        >
          <img src="/nd-logo.png" alt="Newcastle Digest" className="h-14 sm:h-16 md:h-20 w-auto object-contain" />
        </Link>

        <div className="hidden xl:flex items-center flex-1 justify-center gap-4 2xl:gap-6 min-w-0">
          {NAV_LINKS.filter((link) => !link.hideOnDesktop).map((link) => {
            const active = !link.external && isNavLinkActive(link.href, pathname);
            const className = navLinkClass(isDark, active);

            if (link.external) {
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={className}
                  onClick={() => trackIfDirectory(link.href, 'nav_desktop')}
                >
                  {link.name}
                </a>
              );
            }

            return (
              <Link key={link.name} href={link.href} className={className}>
                {link.name}
                {active && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#849bff] rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div id="shop-header-cart" className="empty:hidden flex items-center" />
          <Link
            href="/subscribe"
            className={`px-6 py-3 md:px-8 md:py-3.5 text-[10px] font-sans-main font-black uppercase tracking-[0.2em] transition-all rounded-full shadow-lg ${isDark ? 'bg-[#251f18] text-white hover:bg-white hover:text-[#251f18]' : 'bg-[#849bff] text-white hover:bg-[#6a7be6]'}`}
          >
            Subscribe
          </Link>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className={`xl:hidden p-2 hover:opacity-70 transition-opacity ${isDark ? 'text-white' : 'text-[#251f18]'}`}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-[#faf9f6] text-[#251f18] flex flex-col overflow-y-auto p-6 sm:p-8" style={{ minHeight: '100dvh' }}>
          <div className="flex justify-between items-center mb-10 sm:mb-12">
            <Link href="/" onClick={() => setIsOpen(false)} className="focus:outline-none">
              <img src="/nd-logo.png" alt="Newcastle Digest" className="h-16 w-auto object-contain" />
            </Link>
            <button type="button" onClick={() => setIsOpen(false)} className="p-2 text-[#251f18] hover:opacity-70">
              <X size={32} />
            </button>
          </div>
          <div className="flex flex-col space-y-5 sm:space-y-6 items-center justify-center flex-grow text-center py-6">
            {NAV_LINKS.map((link) =>
              link.external ? (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => {
                    trackIfDirectory(link.href, 'nav_mobile');
                    setIsOpen(false);
                  }}
                  className="text-3xl sm:text-4xl font-sans-main font-black uppercase tracking-tighter text-[#251f18] hover:text-[#849bff] transition-colors"
                >
                  {link.name}
                </a>
              ) : (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-3xl sm:text-4xl font-sans-main font-black uppercase tracking-tighter text-[#251f18] hover:text-[#849bff] transition-colors"
                >
                  {link.name}
                </Link>
              )
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
