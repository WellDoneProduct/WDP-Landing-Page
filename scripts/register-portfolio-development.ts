import { createReadStream } from 'node:fs';
import path from 'node:path';
import { getCliClient } from 'sanity/cli';
import { youmesCaseStudy } from '../lib/youmes-case-study';
import { yonseiCaseStudy } from '../lib/yonsei-case-study';
import { ajouCaseStudy } from '../lib/ajou-case-study';
import { koreamedixCaseStudy } from '../lib/koreamedix-case-study';
import { cncCaseStudy } from '../lib/cnc-case-study';
import { higherCaseStudy, higherSlug } from '../lib/higher-case-study';
import { mediorderCaseStudy, mediorderSlug, nbridgeCaseStudy, nbridgeSlug } from '../lib/operations-case-studies';

const client = getCliClient({ apiVersion: '2026-11-06' }).withConfig({ useCdn: false, perspective: 'raw' });
const mode = process.env.WDP_REGISTER_PORTFOLIO || 'check';
const targetSlugs = process.env.WDP_REGISTER_PORTFOLIO_SLUG?.split(',');

function section(slot: string, label: string, paragraphs: string[], points?: string[]) {
  return { _key: slot, _type: 'portfolioCopySection', slot, label, paragraphs, ...(points ? { points } : {}) };
}

const entries = [
  { slug: 'youmes', name: 'YOUMES', copy: youmesCaseStudy, sections: [
    section('fan-letters', '팬레터와 디지털 포토카드', [youmesCaseStudy.features]),
  ] },
  { slug: 'yonsei', name: yonseiCaseStudy.projectName, copy: yonseiCaseStudy, sections: [
    section('assistant', '리빙랩 도우미', yonseiCaseStudy.assistant.paragraphs, yonseiCaseStudy.assistant.points),
    section('inventory', '인벤토리', yonseiCaseStudy.inventory.paragraphs, yonseiCaseStudy.inventory.points),
    section('toolkit', '툴킷', yonseiCaseStudy.toolkit.paragraphs, yonseiCaseStudy.toolkit.points),
  ] },
  { slug: 'ajou', name: ajouCaseStudy.projectName, copy: ajouCaseStudy, sections: [
    section('architecture', '그룹웨어 중계 서버', [ajouCaseStudy.architectureOpening + '\n' + ajouCaseStudy.architecture]),
    section('account', '겸직 계정 통합', [ajouCaseStudy.accountIntegration]),
    section('clinical', '간호 업무 태블릿 화면', [ajouCaseStudy.clinicalWorkflow]),
  ] },
  { slug: 'koreamedix', name: koreamedixCaseStudy.projectName, copy: koreamedixCaseStudy, sections: [
    section('review', '흡수율 검토', [koreamedixCaseStudy.review]),
    section('delegation', '위탁 관계와 인센티브 관리', [koreamedixCaseStudy.delegationLead + '\n' + koreamedixCaseStudy.delegation]),
    section('outcome', '통합 ERP와 협력사 포털', [koreamedixCaseStudy.outcome]),
  ] },
  { slug: 'cnc', name: cncCaseStudy.projectName, copy: cncCaseStudy, sections: [
    section('training', 'C-REAL 스케치 생성', [cncCaseStudy.training.join('\n')]),
    section('composition', 'C-REAL 스케치 보정', [cncCaseStudy.composition.join('\n')]),
    section('website', '공식 웹사이트와 미술적성검사', [cncCaseStudy.website.join('\n')]),
  ] },
  { slug: higherSlug, name: higherCaseStudy.projectName, copy: higherCaseStudy, sections:
    Object.entries(higherCaseStudy.sections).map(([slot, { label, paragraphs }]) => section(slot, label, paragraphs)),
  },
  { slug: nbridgeSlug, name: nbridgeCaseStudy.projectName, copy: nbridgeCaseStudy, sections:
    nbridgeCaseStudy.sections.map(({ slot, label, paragraphs }) => section(slot, label, paragraphs)),
  },
  { slug: mediorderSlug, name: mediorderCaseStudy.projectName, copy: mediorderCaseStudy, sections:
    mediorderCaseStudy.sections.map(({ slot, label, paragraphs }) => section(slot, label, paragraphs)),
  },
];

type ExistingProject = {
  _id: string;
  _rev: string;
  title: string;
  slug: string;
  status: 'public' | 'comingSoon';
  category?: string;
  thumbnail?: string;
  order: number;
  fields: Record<string, boolean>;
};

async function uploadHero(slug: string, title: string, mobile = false) {
  const variant = mobile ? '-mobile' : slug === 'youmes' || slug === 'yonsei' ? '' : '-desktop';
  const name = slug === 'youmes' ? 'hero-photo' : 'hero';
  const asset = await client.assets.upload('image', createReadStream(path.join(process.cwd(), 'public/editorial', slug, name + variant + '.webp')), {
    filename: slug + (mobile ? '-mobile' : '') + '-hero.webp',
  });
  return { _type: 'image', alt: title + ' 프로젝트 대표 이미지', asset: { _type: 'reference', _ref: asset._id } };
}

async function main() {
  const { projectId, dataset, token } = client.config();
  if (projectId !== 'r3e6hitc' || dataset !== 'development' || !token) throw new Error('개발용 Sanity 데이터셋과 로그인 권한이 필요합니다.');
  if (!['check', 'stage', 'publish'].includes(mode)) throw new Error('지원하지 않는 등록 모드입니다.');
  const selected = targetSlugs ? entries.filter(entry => targetSlugs.includes(entry.slug)) : entries;
  if (targetSlugs && selected.length !== new Set(targetSlugs).size) throw new Error('등록할 포트폴리오 주소를 확인해주세요.');
  const documents = await client.fetch<ExistingProject[]>(`*[_type == "project" && slug.current in $slugs]{
    _id, _rev, title, "slug":slug.current, status, category, "thumbnail":thumbnail.asset._ref, order,
    "fields":{
      "service": length(coalesce(service,""))>0, "description": length(coalesce(description,""))>0,
      "period": length(coalesce(period,""))>0, "scope": length(coalesce(scope,""))>0,
      "client": length(coalesce(client,""))>0, "overview": length(coalesce(overview,""))>0,
      "heroImage": defined(heroImage.asset._ref), "heroMobileImage": defined(heroMobileImage.asset._ref),
      "caseStudyCopy": count(coalesce(caseStudyCopy.sections,[]))>0
    }
  }`, { slugs: selected.map(entry => entry.slug) });

  const matched = selected.map(entry => {
    const candidates = documents.filter(item => item.slug === entry.slug);
    const document = candidates[0];
    if (candidates.length !== 1 || !document || document._id.startsWith('drafts.') || document._id.startsWith('versions.') || !document.category || !document.thumbnail || !Number.isInteger(document.order)) {
      throw new Error(entry.slug + '의 기존 문서 또는 편집 중인 초안을 확인해주세요.');
    }
    return { entry, document };
  });
  if (mode === 'check') {
    console.log(matched.map(({ document }) => ({ id: document._id, title: document.title, status: document.status, completed: Object.values(document.fields).filter(Boolean).length })));
    return;
  }

  const changes = await Promise.all(matched.map(async ({ entry, document }) => {
    const { description, period, scope, client: clientName, overview } = entry.copy;
    const fields: Record<string, unknown> = { service: '웹/앱 서비스 개발', description, period, scope, client: clientName, overview, caseStudyCopy: { projectName: entry.name, sections: entry.sections } };
    const pending = Object.fromEntries(Object.entries(fields).filter(([key]) => !document.fields[key]));
    const [heroImage, heroMobileImage] = await Promise.all([
      document.fields.heroImage ? undefined : uploadHero(entry.slug, document.title),
      document.fields.heroMobileImage ? undefined : uploadHero(entry.slug, document.title, true),
    ]);
    if (heroImage) pending.heroImage = heroImage;
    if (heroMobileImage) pending.heroMobileImage = heroMobileImage;
    if (mode === 'publish' && document.status !== 'public') pending.status = 'public';
    return { document, pending };
  }));

  const pending = changes.filter(item => Object.keys(item.pending).length > 0);
  if (pending.length) {
    const transaction = client.transaction();
    for (const { document, pending: fields } of pending) transaction.patch(document._id, patch => patch.ifRevisionId(document._rev).set(fields));
    await transaction.commit({ visibility: 'sync' });
  }
  console.log(`${pending.length}건 반영 완료 (${mode}).`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
