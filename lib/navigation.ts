export type NavLink = {
  name: string;
  href: string;
  external?: boolean;
};

// Add a What's On item here when /whats-on-this-week exists. Do not invent that route yet.
export const NAV_LINKS: NavLink[] = [
  { name: 'Home', href: '/' },
  { name: 'Latest Edition', href: '/previous-newsletters' },
  { name: 'Experiences', href: '/experiences' },
  { name: 'Shop', href: '/shop' },
  { name: 'Events', href: '/events' },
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

  const path = href.replace(/#.*/, '');
  if (path === '/shop' && pathname.startsWith('/shop/admin')) {
    return false;
  }

  return pathname === path || pathname.startsWith(`${path}/`);
}
