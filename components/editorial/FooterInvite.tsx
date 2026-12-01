'use client';

import { usePathname } from 'next/navigation';
import { designedPortfolioSlugs } from '@/lib/portfolio-case-copy';

const portfolioWithoutInvite = ['/portfolio', ...designedPortfolioSlugs.map(slug => `/portfolio/${slug}`)];

export default function FooterInvite({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideInvite = pathname === '/privacy' || pathname === '/news' || portfolioWithoutInvite.includes(pathname) || pathname === '/blog' || pathname.startsWith('/blog/');
  return hideInvite ? null : children;
}
