import { projectTerms } from '@/lib/project-meta';
import type { Project } from '@/lib/content-types';
import { higherCaseStudy as study } from '@/lib/higher-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './higher-detail.module.css';

const artPath = '/editorial/higher/';
const artwork = {
  hero: { alt: '', desktop: [2160, 984], tablet: [1116, 639], mobile: [590, 480] },
  main: { alt: '하이어코퍼레이션 웹사이트의 주요 사업 소개', desktop: [1560, 786], tablet: [996, 502], mobile: [530, 267] },
  'brand-story': { alt: '미션과 약속을 소개하는 브랜드 페이지', desktop: [762, 767], tablet: [487, 489], mobile: [530, 533] },
  'brand-identity': { alt: '하이어코퍼레이션의 로고와 컬러', desktop: [761, 384], tablet: [486, 245], mobile: [530, 268] },
  'brand-website': { alt: '브랜드 메시지를 담은 웹사이트 메인 화면', desktop: [761, 384], tablet: [486, 245], mobile: [530, 268] },
  global: { alt: '국가별 협력 현황을 탐색하는 글로벌 비즈니스 페이지', desktop: [1560, 786], tablet: [996, 502], mobile: [530, 267] },
  products: { alt: '힐로웨이브 제품 이미지와 상세 정보 화면', desktop: [1560, 786], tablet: [996, 502], mobile: [530, 267] },
  press: { alt: '하이어코퍼레이션의 보도자료 목록', desktop: [762, 722], tablet: [487, 461], mobile: [530, 502] },
  research: { alt: '기업의 기술과 활동을 소개하는 콘텐츠', desktop: [762, 722], tablet: [487, 461], mobile: [530, 502] },
  careers: { alt: '채용 공고와 지원 안내를 확인하는 페이지', desktop: [1560, 782], tablet: [996, 499], mobile: [530, 266] },
} as const;

function Artwork({ name }: { name: keyof typeof artwork }) {
  const { alt, desktop, tablet, mobile } = artwork[name];
  const isHero = name === 'hero';
  return (
    <picture className={isHero ? styles.heroPhoto : styles.artwork}>
      <source media="(max-width: 640px)" width={mobile[0]} height={mobile[1]} srcSet={`${artPath}${name}-mobile.webp`} />
      <source media="(max-width: 1023px)" width={tablet[0]} height={tablet[1]} srcSet={`${artPath}${name}-tablet.webp`} />
      <img src={`${artPath}${name}-desktop.webp`} alt={alt} width={desktop[0]} height={desktop[1]}
        fetchPriority={isHero ? 'high' : undefined} loading={isHero ? undefined : 'lazy'} decoding="async" />
    </picture>
  );
}

function SectionCopy({ project, slot }: { project: Project; slot: keyof typeof study.sections }) {
  const { paragraphs } = portfolioCopy(project, slot, study.sections[slot]);
  return <div className={styles.copy}>{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>;
}

export default function HigherDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const description = project.description || study.description;
  const projectName = project.caseStudyCopy?.projectName || study.projectName;

  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <Artwork name="hero" />
        <div className={styles.heroCopy}>
          <h1 aria-label={projectName}>
            <picture>
              <source media="(max-width: 640px)" srcSet={`${artPath}wordmark-mobile.svg`} />
              <img src={`${artPath}wordmark-desktop.svg`} width={287} height={80} alt="" />
            </picture>
          </h1>
          <p className={styles.description}>
            {description === study.description ? (<>
              <span className={styles.wideDescription}>
                {study.descriptionLines[0]}<br />{study.descriptionLines[1]}
              </span>
              <span className={styles.mobileDescription}>
                {study.mobileDescriptionLines[0]}<br />{' '}{study.mobileDescriptionLines[1]}
              </span>
            </>) : description}
          </p>
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', projectName],
          ...projectTerms(project.slug, project.period || study.period),
          ['프로젝트 범위', '기획, UI/UX 디자인, 프론트엔드 개발, 테스트'],
          ['클라이언트', project.client || study.client],
        ]} />

        <section className={styles.overview}>
          <h2>Overview</h2>
          <p className={styles.copy}>{project.overview || study.overview}</p>
        </section>

        <section className={styles.feature} aria-label={study.sections.brand.label}>
          <Artwork name="main" />
          <SectionCopy project={project} slot="brand" />
          <div className={styles.galleryRow}>
            <Artwork name="brand-story" />
            <div className={styles.brandPair}>
              <Artwork name="brand-identity" />
              <Artwork name="brand-website" />
            </div>
          </div>
        </section>

        <section className={styles.feature} aria-label={study.sections.global.label}>
          <Artwork name="global" />
          <SectionCopy project={project} slot="global" />
        </section>

        <section className={styles.feature} aria-label={study.sections.products.label}>
          <Artwork name="products" />
          <SectionCopy project={project} slot="products" />
        </section>

        <section className={styles.feature} aria-label={study.sections.company.label}>
          <div className={styles.companyGallery}>
            <div className={styles.galleryRow}>
              <Artwork name="press" />
              <Artwork name="research" />
            </div>
            <Artwork name="careers" />
          </div>
          <SectionCopy project={project} slot="company" />
        </section>

        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} className={styles.nextProject} />}
    </main>
  );
}
