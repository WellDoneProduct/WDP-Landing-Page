import { jsonLd, organization, absoluteUrl } from './seo';
import { serviceUrl } from './services';

// Service routes share the home template, including its default social tags.
const pages = {
  'web-app': {
    name: '웹앱 서비스 개발',
    description: '신규 웹앱을 기획하거나 기존 서비스를 개선할 때 필요한 기능과 개발 범위를 웰던프로덕트의 실제 프로젝트 사례로 살펴보세요.',
  },
  'ai-system': {
    name: 'AI 시스템 개발',
    description: '기존 시스템에 AI를 연결하거나 새로 구축합니다. 매출·재고 조회, 사내 문서 기반 답변, 상품 추천 등 업무별 적용 사례를 확인하세요.',
  },
  'ax-automation': {
    name: 'AX 업무 자동화',
    description: '문서에서 필요한 정보를 추출해 다음 업무로 연결합니다. 자동으로 처리할 단계와 담당자가 검토할 단계를 나누는 예시를 확인하세요.',
  },
  'ai-monitoring': {
    name: 'AI 모니터링',
    description: '여러 AI 도구의 부서별 접근 권한과 사용량, 비용을 한곳에서 관리하고 민감정보 처리 정책을 적용하는 방법을 살펴보세요.',
  },
  'enterprise-system': {
    name: '기업 시스템',
    description: '주문·재고·승인 업무를 연결하는 맞춤형 기업 시스템을 개발합니다. 웰던프로덕트의 구축 사례와 업무 규칙 검증 방식을 확인하세요.',
  },
  'modernization': {
    name: 'AI 기반 노후화 시스템 현대화',
    description: '기존 시스템의 코드와 업무 규칙을 분석해 새 기술로 전환합니다. 원본과 기능 및 처리 결과를 대조하는 방식과 전환 범위를 확인하세요.',
  },
} as const;

export function serviceHead(head: string, slug: keyof typeof pages) {
  const { name, description } = pages[slug];
  const url = absoluteUrl(serviceUrl(slug));
  const title = name + ' | 웰던프로덕트';
  const schema = {
    '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
    name, url, description,
    provider: { '@id': organization['@id'], '@type': 'Organization', name: organization.name, url: absoluteUrl('/') },
  };

  return head
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(/<meta\s+(?:name|property)="(?:description|og:(?:url|title|description)|twitter:(?:title|description))"[^>]*>/g, '')
    .replace('</head>', () => `<meta name="description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <script type="application/ld+json">${jsonLd(schema)}</script>
  </head>`);
}
