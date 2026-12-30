import { DIRECTORY_URLS } from '@/lib/directory';

export type NavLink = {
  name: string;
  href: string;
  external?: boolean;
  hideOnDesktop?: boolean;
};

export const NAV_LINKS: NavLink[] = [
  { name: 'Home', href: '/', hideOnDesktop: true },
  { name: 'Latest Edition', href: '/previous-newsletters' },
  { name: "What's On", href: '/events' },
  { name: 'Directory', href: DIRECTORY_URLS.home, external: true },
  { name: 'Experiences', href: '/experiences' },
  { name: 'Shop', href: '/shop' },
  { name: 'Journal', href: '/journal' },
  { name: 'Getaways', href: '/getaways' },
  { name: 'Advertise', href: '/work' },
  { name: 'Jobs', href: '/jobs' },
  { name: 'Contact', href: '/contact' },
];

export function isNavLinkActive(href: string, pathname: string): boolean {
  if (href === '/') {
    return pathname === '/';
  }

  if (href.startsWith('http://') || href.startsWith('https://')) {
    return false;
  }

  const path = href.replace(/#.*/, '');
  if (path === '/shop' && pathname.startsWith('/shop/admin')) {
    return false;
  }

  return pathname === path || pathname.startsWith(`${path}/`);
}
