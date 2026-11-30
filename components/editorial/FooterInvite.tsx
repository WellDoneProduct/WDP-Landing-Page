'use client';

import { usePathname } from 'next/navigation';
import { youmesSlug } from '@/lib/youmes-case-study';
import { yonseiSlug } from '@/lib/yonsei-case-study';
import { ajouSlug } from '@/lib/ajou-case-study';
import { koreamedixSlug } from '@/lib/koreamedix-case-study';
import { cncSlug } from '@/lib/cnc-case-study';

export default function FooterInvite({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const portfolioWithoutInvite = ['/portfolio', `/portfolio/${youmesSlug}`, `/portfolio/${yonseiSlug}`, `/portfolio/${ajouSlug}`, `/portfolio/${koreamedixSlug}`, `/portfolio/${cncSlug}`];
  const hideInvite = pathname === '/news' || portfolioWithoutInvite.includes(pathname) || pathname === '/blog' || pathname.startsWith('/blog/');
  return hideInvite ? null : children;
}
