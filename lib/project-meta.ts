export const projectMeta: Record<string, [string[], number, string]> = {
  ajou: [['기업 시스템', '모바일 그룹웨어', '의료'], 7, '5천만~1억 원'],
  koreamedix: [['기업 시스템', 'ERP', '제약'], 12, '1억~3억 원'],
  mediorder: [['웹·앱 서비스', '수·발주 시스템', '의료기기'], 8, '1억~3억 원'],
  yonsei: [['웹 서비스', 'AI 문서 검색(RAG)', '교육·연구'], 6, '5천만~1억 원'],
  cnc: [['AX 업무 자동화', '이미지 생성', '교육'], 8, '5천만~1억 원'],
  nbridge: [['기업 시스템', 'MES', '화장품 제조'], 6, '1억~3억 원'],
  youmes: [['웹·앱 서비스', '팬 커뮤니티', '엔터테인먼트'], 8, '1억~3억 원'],
  higher: [['웹·앱 서비스', '기업 홈페이지', '의료기기'], 4, '1천만~3천만 원'],
};

export function projectTerms(slug: string, fallback: string): [string, string][] {
  if (!Object.hasOwn(projectMeta, slug)) return [['프로젝트 기간', fallback]];
  const [tags, months, budget] = projectMeta[slug];
  return [['프로젝트 기간', `${months}개월`], ['금액대', budget], ['프로젝트 유형', tags.join(' · ')]];
}
