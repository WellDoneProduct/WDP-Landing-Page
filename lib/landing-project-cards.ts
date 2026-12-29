import { titleText } from './title-text';
import { sanityImageUrl, sanitySrcSet } from './sanity-image';
import type { Project } from './content-types';

const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  );
// Short home-page copy for existing projects. New projects use their CMS fields.
const summaries = new Map<string, [string, string]>([
  ['ajou', ['교직원 모바일 그룹웨어', '메일과 전자결재, 근무·인사 업무를 하나의 앱에 통합했습니다.']],
  [
    'koreamedix',
    [
      '의약품 유통 ERP 및 협력사 포털',
      '매출 관리부터 수수료 정산, 제약사 청구까지 하나의 시스템으로 통합했습니다.',
    ],
  ],
  [
    'mediorder',
    ['의료기기 수·발주 플랫폼', '병원과 제약사가 의료기기를 주문하고 발주하는 전용 쇼핑몰을 구축했습니다.'],
  ],
  [
    'yonsei',
    [
      '기후변화 리빙랩 사이트',
      '주민과 기업, 지자체가 함께 기후변화 적응 계획을 세우고 실행하는 시스템을 만들었습니다.',
    ],
  ],
  [
    'cnc',
    [
      '미술 수업용 이미지 생성 AI',
      '학생들이 다양한 창작 예시를 만들 수 있도록 전용 AI 모델과 시스템을 개발했습니다.',
    ],
  ],
  ['nbridge', ['화장품 생산관리 시스템', '발주부터 자재·재고 관리까지 한곳에서 처리하도록 설계했습니다.']],
  [
    'youmes',
    [
      '팬 커뮤니티 앱과 관리자 웹',
      '팬들이 캐릭터와 소통하고 운영팀이 콘텐츠와 일정을 관리할 수 있게 했습니다.',
    ],
  ],
  [
    'higher',
    [
      '의료기기 기업 소개 웹사이트',
      '미용 의료기기와 바이오 기술 사업을 소개하는 랜딩 페이지를 제작했습니다.',
    ],
  ],
]);

// Keep the project summary visible on touch screens and respect CMS visibility.
export function homeProjectCards(projects: Project[]) {
  return projects
    .map((project) => {
      const locked = project.status !== 'public';
      const title = escape(titleText(project.title));
      const [headline, description] = summaries.get(project.slug) ?? [
        titleText(project.title),
        project.description,
      ];
      const width = (Math.min(520, Math.max(1, project.logoWidth ?? 240)) / 520) * 100;
      const srcSet = sanitySrcSet(project.thumbnail?.url, [480, 720, 1040, 1440]);
      const sources = srcSet
        ? ` srcset="${escape(srcSet)}" sizes="(max-width: 767px) calc(100vw - 40px), 564px"`
        : '';
      const content = `<div class="project-art" aria-hidden="true"><img class="project-bg" loading="lazy" src="${escape(sanityImageUrl(project.thumbnail?.url, 1040))}"${sources} decoding="async" alt="${escape(project.thumbnail?.alt?.trim() ?? '')}" /><div class="project-tint" style="background:${escape(project.tint ?? 'rgba(0,0,0,.25)')}" ></div>${project.logo ? `<img class="project-logo" loading="lazy" src="${escape(sanityImageUrl(project.logo.url, 640))}" alt="${title}" style="width:${width}%" />` : ''}</div><div class="project-summary">
      <small>${headline === titleText(project.title) ? escape(project.category) : title}</small>
      <h3>${escape(headline)}</h3>
      ${description ? `<p>${escape(description)}</p>` : ''}
      ${locked ? '<span>상세 내용 준비 중</span>' : ''}
    </div>`;
      return locked
        ? `<article class="project-card is-locked">${content}</article>`
        : `<a class="project-card" href="/portfolio/${encodeURIComponent(project.slug)}">${content}</a>`;
    })
    .join('');
}
