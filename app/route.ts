import fs from 'node:fs';
import path from 'node:path';
import { getProjects } from '@/lib/content';
import { homeNewsletter } from '@/lib/home-newsletter';
import { homeProjectCards } from '@/lib/landing-project-cards';
import { NextResponse } from 'next/server';
import { isIndexable, SITE_URL, organization, jsonLd } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = 300;

export const GET = async () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'app/home.html'),
    'utf-8',
  );
  const moaAssets = '<link rel="stylesheet" href="/moa-development/launcher.css" />'
    + '<script src="/moa-development/launcher.js" data-wdp-moa-development defer></script>';
  const html = source
    .replace('</head>', `${moaAssets}</head>`)
    // Discover the above-the-fold CSS background before styles finish loading.
    .replace('<head>', '<head><link rel="preload" as="image" href="/Gradient.svg" fetchpriority="high" />')
    .replaceAll('href="/#cta"', 'href="#cta"')
    .replace('<!-- HOME_SPLASH -->', `<div class="splash" id="splash" aria-hidden="true"><div id="splashLogo" class="splash-logo"></div></div>
      <script src="/splash-motion.js" defer></script>`)
    .replace('</head>', `<script>try{if(location.hash==="#cta"||sessionStorage.getItem("wdp:splash:seen")==="1")document.documentElement.classList.add("splash-seen")}catch{}</script>
      <style>.splash-seen .splash{display:none!important}</style><noscript><style>.splash{display:none}</style></noscript></head>`)
    .replace('<!-- HOME_NEWSLETTER -->', homeNewsletter)
    .replace('</head>', `<link rel="stylesheet" href="/home/newsletter.css" /><link rel="canonical" href="${SITE_URL}/" /><meta name="robots" content="${isIndexable ? 'index,follow' : 'noindex,nofollow'}" /><script type="application/ld+json">${jsonLd(organization)}</script></head>`);

  const cards = homeProjectCards(await getProjects());
  return new NextResponse(html.replace('<!-- HOME_PROJECT_CARDS -->', () => cards), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=300, must-revalidate',
    },
  });
};
