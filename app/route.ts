import { homeBody, intro, brand, briefs } from './home-content';
import { styles } from './home-style';
import { actions } from './home-actions';
import fs from 'node:fs';
import path from 'node:path';
import { getProjects } from '@/lib/content';
import { homeNewsletter } from '@/lib/home-newsletter';
import { homeProjectCards } from '@/lib/home-project-cards';
import { NextResponse } from 'next/server';
import { isIndexable, SITE_URL, organization, jsonLd } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = 300;

export const GET = async () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'public/ai-native.html'),
    'utf-8',
  );
  // The separately deployed development site uses a production build, so NODE_ENV is not a feature flag.
  const moaDevelopment = process.env.WDP_ENVIRONMENT === 'development'
    && process.env.NEXT_PUBLIC_SANITY_DATASET === 'development';
  const moaAssets = moaDevelopment
    ? '<link rel="stylesheet" href="/moa-development/launcher.css" />'
      + '<script src="/moa-development/launcher.js" data-wdp-moa-development defer></script>'
    : '';
  const html = source
    .replace('</head>', `${moaAssets}</head>`)
    // Discover the above-the-fold CSS background before styles finish loading.
    .replace(
      '<head>',
      '<head><link rel="preload" as="image" href="/Gradient.svg" fetchpriority="high" />',
    )
    .replace(
      /<section class="hero"[\s\S]*?(?=<div class="form-group">)/,
      () =>
        homeBody.replace('<section class="section native-cases"', match =>
          fs.readFileSync(path.join(process.cwd(), 'public/webapp-layers.html'), 'utf8') + match
        ) +
        source.slice(
          source.indexOf('<section class="section cta-section"'),
          source.indexOf('<h2 data-analytics-form-view'),
        ) +
        intro,
    )
    .replace('>상담받기</a>', '>무료 상담 신청</a>')
    .replace('id="agree" required checked', 'id="agree" required')
    .replace(
      '문의 사업영역, 프로젝트 설명',
      '문의 사업영역, 상담 관심사, 프로젝트 설명',
    )
    .replace(
      '어떤 프로젝트를 고민 중이신지 간략히 적어주세요.',
      '예) 고객이 직접 예약하고 직원이 일정을 관리하는 앱을 만들고 싶습니다.',
    )
    .replace('상담 신청하기', '30분 무료 상담 신청하기')
    .replace('영업일 1일 내 담당자가 연락드립니다.', '')
    .replace(
      '<div class="footer-band">',
      () => brand + '<div class="footer-band">',
    )
    .replace(
      '</main>',
      '</main><a class="dock" href="#cta">개발 범위·비용 상담받기　→</a>',
    )
    .replace('</body>', () => `<script>${actions}</script></body>`)
    .replace('</head>', () => `<style>${styles}</style></head>`)
    .replaceAll('href="/#cta"', 'href="#cta"')
    .replace(
      '<!-- HOME_SPLASH -->',
      `<div class="splash" id="splash" aria-hidden="true"><div id="splashLogo" class="splash-logo"></div></div>
      <script src="/splash-motion.js" defer></script>`,
    )
    .replace(
      '</head>',
      `<script>try{if(location.hash==="#cta"||sessionStorage.getItem("wdp:splash:seen")==="1")document.documentElement.classList.add("splash-seen")}catch{}</script>
      <style>.splash-seen .splash{display:none!important}</style><noscript><style>.splash{display:none}</style></noscript></head>`,
    )
    .replace('<!-- HOME_NEWSLETTER -->', homeNewsletter)
    .replace(
      '</head>',
      `<link rel="stylesheet" href="/home-newsletter.css" /><link rel="stylesheet" href="/project-team.css" /><link rel="stylesheet" href="/portfolio-meta.css" /><link rel="canonical" href="${SITE_URL}/" /><meta name="robots" content="${isIndexable ? 'index,follow' : 'noindex,nofollow'}" /><script type="application/ld+json">${jsonLd(organization)}</script></head>`,
    );

  const order = Object.keys(briefs);
  const rank = (slug: string) =>
    order.includes(slug) ? order.indexOf(slug) : order.length;
  const projects = [...(await getProjects())].sort(
    (a, b) => rank(a.slug) - rank(b.slug),
  );
  const cards = projects
    .map((project) => {
      const card = homeProjectCards([project]);
      if (!Object.hasOwn(briefs, project.slug)) return card;
      const brief =
        project.status === 'public'
          ? briefs[project.slug]
          : briefs[project.slug].replace(
              '프로젝트 보기 →',
              '상세 내용 준비 중',
            );
      return card.replace(
        /<div class="project-overlay">[\s\S]*?<\/span><\/div>/,
        () => `<div class="brief">${brief}</div>`,
      );
    })
    .join('');
  return new NextResponse(
    html.replace('<!-- HOME_PROJECT_CARDS -->', () => cards),
    {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=0, s-maxage=300, must-revalidate',
      },
    },
  );
};
