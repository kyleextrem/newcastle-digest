'use client';

import type { ReactNode } from 'react';
import { trackDirectoryReferralClick } from '@/lib/analytics';

export function DirectoryLink({
  href,
  children,
  className,
  placement,
  destination,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  placement: string;
  destination?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() =>
        trackDirectoryReferralClick({
          placement,
          destination: destination || href,
        })
      }
    >
      {children}
    </a>
  );
}
