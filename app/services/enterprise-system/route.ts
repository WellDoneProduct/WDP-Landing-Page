import { homeBody, intro, brand, briefs } from "../../home-content";
import { styles } from "../../home-style";
import { actions } from "../../home-actions";
import fs from "node:fs";
import path from "node:path";
import { getProjects } from "@/lib/content";
import { homeNewsletter } from "@/lib/home-newsletter";
import { homeProjectCards } from "@/lib/home-project-cards";
import { NextResponse } from "next/server";
import { isIndexable, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = 300;

import { serviceHead } from "@/lib/service-head";

const read = (name: string) =>
  fs.readFileSync(path.join(process.cwd(), "public", name), "utf8");
function shared(id: string) {
  const position = homeBody.indexOf('id="' + id + '"');
  if (position < 0) throw new Error("Missing shared section " + id);
  return homeBody.slice(
    homeBody.lastIndexOf("<section", position),
    homeBody.indexOf("</section>", position) + 10,
  );
}
const hero = String.raw`<section class="hero" id="hero">
        <div class="container hero-inner">
          <div class="hero-h1-group">
            <p class="webLabel">기업 시스템 개발</p>
<h1 class="display-sm hero-h1"><span class="hero-h1-brand">우리 회사 업무에 딱 맞는</span> <br><span class="hero-h1-cat">시스템을 개발합니다.</span></h1>
<p class="hero-tagline">전문가가 부서별 업무 흐름에 맞춰 설계하고<br> AI로 개발 기간과 비용을 줄입니다.</p></div>
          <div class="hero-ctas">
            <span class="planet-light" aria-hidden="true"></span>
            <a href="#cta" class="btn-hero btn-hero-primary">개발 범위·비용 상담받기</a><a href="#cases" class="btn-hero btn-hero-outline">개발 사례 보기　↓</a><span class="no-plan">기획서 없이도 무료로 상담받으실 수 있습니다.</span>
          </div>
        </div>
      </section>`;
const cases = String.raw`<section class="section native-cases" id="cases"><div class="container"><div class="section-head"><svg class="kick" id="k4" viewBox="-10 -4 257 73" aria-hidden="true"><g class="kp" style="transform:matrix(1,0,0,1,181.556,0.425)"><path d="M46.3 0L27.78 0L0 48.11M46.3 0L18.52 48.11M46.3 0L55.56 16.04L27.78 64.15M18.52 48.11L27.78 64.15M18.52 48.11L0 48.11M27.78 64.15L9.26 64.15L0 48.11" fill="none" stroke="#000" stroke-width="1"></path></g><g class="kp" style="transform:matrix(1,0,0,1,65.855,0.425)"><path d="M46.3 0L27.78 0L0 48.11M46.3 0L18.52 48.11M46.3 0L55.56 16.04L27.78 64.15M18.52 48.11L27.78 64.15M18.52 48.11L0 48.11M27.78 64.15L9.26 64.15L0 48.11" fill="none" stroke="#000" stroke-width="1"></path></g><g class="kp" style="transform:matrix(1,0,0,-1,0.3,64.575)"><path d="M46.3 0L27.78 0L0 48.11M46.3 0L18.52 48.11M46.3 0L55.56 16.04L27.78 64.15M18.52 48.11L27.78 64.15M18.52 48.11L0 48.11M27.78 64.15L9.26 64.15L0 48.11" fill="none" stroke="#000" stroke-width="1"></path></g><g class="kp" style="transform:matrix(1,0,0,-1,116,64.575)"><path d="M46.3 0L27.78 0L0 48.11M46.3 0L18.52 48.11M46.3 0L55.56 16.04L27.78 64.15M18.52 48.11L27.78 64.15M18.52 48.11L0 48.11M27.78 64.15L9.26 64.15L0 48.11" fill="none" stroke="#000" stroke-width="1"></path></g></svg><h2>기업 시스템 개발 사례</h2><p class="lead">기업마다 다른 업무 방식에 맞춰 개발했습니다.</p></div><div class="portfolio-grid" id="worklist"><!-- HOME_PROJECT_CARDS --></div><button id="expandWork" hidden type="button" aria-controls="worklist" aria-expanded="false"></button></div></section>`;

export const GET = async () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), "public/ai-native.html"),
    "utf-8",
  );
  const html = source
    .replace(/<head>[\s\S]*?<\/head>/, (head) =>
      serviceHead(head, "enterprise-system"),
    )
    // Discover the above-the-fold CSS background before styles finish loading.
    .replace(
      "<head>",
      '<head><link rel="preload" as="image" href="/Gradient.svg" fetchpriority="high" />',
    )
    .replace(
      /<section class="hero"[\s\S]*?(?=<div class="form-group">)/,
      () =>
        hero +
        '<div class="native-content">' +
        shared("partners") +
        "</div>" +
        read("enterprise-problems.html") +
        read("enterprise-band.html") +
        '<div class="native-content">' +
        shared("process") +
        "</div>" +
        read("webapp-layers.html") +
        cases +
        read("enterprise-features.html") +
        read("enterprise-faq.html") +
        source.slice(
          source.indexOf('<section class="section cta-section"'),
          source.indexOf("<h2 data-analytics-form-view"),
        ) +
        intro
          .replace("우리 프로젝트,", "기업 시스템 개발,")
          .replace("먼저 개발할 기능과 범위", "우선 개발할 업무와 기능")
          .replace(
            "기존 시스템과의 연동 가능성",
            "기존 시스템 연동과 데이터 이전 범위",
          )
          .replace(
            "30분 무료 상담 일정을 조율합니다.",
            '<span class="call-time">30분 무료 상담 일정을 조율합니다.</span>',
          ),
    )
    .replace(
      '<option value="enterprise-system">기업 시스템',
      '<option value="enterprise-system" selected>기업 시스템 개발',
    )
    .replace(
      /<div class="form-group">\s*<label class="form-label" for="project"/,
      (match) =>
        `<fieldset class="form-group kindChoice"><legend class="form-label">프로젝트 유형 <span class="optional">(선택)</span></legend><div><label><input type="radio" name="projectType" value="신규 구축"><span>신규 구축</span></label><label><input type="radio" name="projectType" value="개선·연동"><span>개선·연동</span></label><label><input type="radio" name="projectType" value="아직 미정"><span>아직 미정</span></label></div></fieldset><div class="picked"><div>관심 기능 <a href="#features">기능 선택·변경 ↑</a></div><div id="pickedList"></div></div>` +
        match,
    )
    .replace(">상담받기</a>", ">무료 상담 신청</a>")
    .replace('id="agree" required checked', 'id="agree" required')
    .replace(
      "문의 사업영역, 프로젝트 설명",
      "문의 사업영역, 상담 관심사, 프로젝트 설명",
    )
    .replace(
      "어떤 프로젝트를 고민 중이신지 간략히 적어주세요.",
      "예) 영업팀이 받은 주문을 물류팀에서 다시 입력하고 있습니다.",
    )
    .replace("상담 신청하기", "30분 무료 상담 신청하기")
    .replace("영업일 1일 내 담당자가 연락드립니다.", "")
    .replace(
      '<div class="footer-band">',
      () => brand + '<div class="footer-band">',
    )
    .replace(
      "</main>",
      '</main><a class="dock" href="#cta">개발 범위·비용 상담받기　→</a>',
    )
    .replace(
      "</body>",
      () =>
        `<script src="/enterprise.js" defer></script><script>${actions}</script></body>`,
    )
    .replace("</head>", () => `<style>${styles}</style></head>`)
    .replaceAll('href="/#cta"', 'href="#cta"')
    .replace(
      "<!-- HOME_SPLASH -->",
      `<div class="splash" id="splash" aria-hidden="true"><div id="splashLogo" class="splash-logo"></div></div>
      <script src="/splash-motion.js" defer></script>`,
    )
    .replace(
      "</head>",
      `<script>try{if(location.hash==="#cta"||sessionStorage.getItem("wdp:splash:seen")==="1")document.documentElement.classList.add("splash-seen")}catch{}</script>
      <style>.splash-seen .splash{display:none!important}</style><noscript><style>.splash{display:none}</style></noscript></head>`,
    )
    .replace("<!-- HOME_NEWSLETTER -->", homeNewsletter)
    .replace(
      "</head>",
      `<link rel="stylesheet" href="/home-newsletter.css" /><link rel="stylesheet" href="/webapp.css" /><link rel="stylesheet" href="/project-team.css" /><link rel="stylesheet" href="/reading.css" /><link rel="stylesheet" href="/enterprise.css?v=erp12" /><link rel="stylesheet" href="/portfolio-meta.css" /><link rel="canonical" href="${SITE_URL}/services/enterprise-system" /><meta name="robots" content="${isIndexable ? "index,follow" : "noindex,nofollow"}" /></head>`,
    );

  const allProjects = await getProjects();
  const projects = ["koreamedix", "nbridge", "mediorder", "ajou"].flatMap(
    (slug) => allProjects.filter((p) => p.slug === slug),
  );
  const cards = projects
    .map((project) => {
      const card = homeProjectCards([project]);
      if (!Object.hasOwn(briefs, project.slug)) return card;
      const brief =
        project.status === "public"
          ? briefs[project.slug]
          : briefs[project.slug].replace(
              "프로젝트 보기 →",
              "상세 내용 준비 중",
            );
      return card.replace(
        /<div class="project-overlay">[\s\S]*?<\/span><\/div>/,
        () => `<div class="brief">${brief}</div>`,
      );
    })
    .join("");
  return new NextResponse(
    html.replace("<!-- HOME_PROJECT_CARDS -->", () => cards),
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, s-maxage=300, must-revalidate",
      },
    },
  );
};
