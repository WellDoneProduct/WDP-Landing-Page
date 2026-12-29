import { projectTerms } from '@/lib/project-meta';
import type { Project } from '@/lib/content-types';
import { titleText } from '@/lib/title-text';
import { koreamedixCaseStudy } from '@/lib/koreamedix-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './koreamedix-detail.module.css';

const artPath = '/editorial/koreamedix/';
const artwork = {
  hero: { alt: '', desktop: [2160, 984], tablet: [1116, 639], mobile: [590, 908] },
  review: { alt: '병원과 약국의 흡수율을 지도와 표로 검토하는 ERP 화면', desktop: [1560, 710], tablet: [996, 479], mobile: [530, 265] },
  structure: { alt: '상하위 위탁 관계를 트리로 관리하는 화면', desktop: [762, 710], tablet: [996, 710], mobile: [530, 475] },
  incentive: { alt: '실적 구간별 인센티브 정책을 관리하는 화면', desktop: [762, 710], tablet: [996, 710], mobile: [530, 412] },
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

export default function KoreamedixDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const study = koreamedixCaseStudy;
  const description = project.description || study.description;
  const overview = project.overview || study.overview;

  const review = portfolioCopy(project, 'review', { paragraphs: [study.review] }).paragraphs.join(' ');
  const delegation = portfolioCopy(project, 'delegation', { paragraphs: [study.delegationLead + '\n' + study.delegation] }).paragraphs.join('\n').split('\n');
  const outcome = portfolioCopy(project, 'outcome', { paragraphs: [study.outcome] }).paragraphs.join(' ');

  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <Artwork name="hero" />
        <div className={styles.heroCopy}>
          <h1><img src={`${artPath}wordmark.svg`} width={444} height={88} alt={titleText(project.title)} /></h1>
          <p className={styles.description}>
            {description === study.description ? (
              <>
                <span className={styles.wideDescription}>
                  {study.descriptionLines.map(line => <span key={line}>{line}{' '}</span>)}
                </span>
                <span className={styles.mobileDescription}>
                  {study.mobileDescriptionLines.map(line => <span key={line}>{line}{' '}</span>)}
                </span>
              </>
            ) : description}
          </p>
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', project.caseStudyCopy?.projectName || study.projectName],
          ...projectTerms(project.slug, project.period || study.period),
          ['프로젝트 범위', '기획, UI/UX 디자인, 프론트엔드·백엔드 개발, 테스트'],
          ['클라이언트', project.client || study.client],
        ]} />

        <section className={styles.overview}>
          <h2>Overview</h2>
          <p className={styles.copy}>
            {overview === study.overview
              ? study.overviewLines.map(line => <span key={line}>{line}{' '}</span>)
              : overview}
          </p>
        </section>

        <section className={styles.features} aria-label="흡수율 검토와 위탁·인센티브 관리">
          <figure>
            <Artwork name="review" />
            <figcaption>[흡수율 검토 화면, 상]</figcaption>
          </figure>
          <p className={styles.copy}>{review}</p>
          <figure>
            <div className={styles.policies}>
              <Artwork name="structure" />
              <Artwork name="incentive" />
            </div>
            <figcaption>
              <span className={styles.sideCaption}>[상하위 위탁 관계 트리 구조, 좌], [실적 구간별 인센티브 정책, 우]</span>
              <span className={styles.stackedCaption}>[상하위 위탁 관계 트리 구조, 상], [실적 구간별 인센티브 정책, 하]</span>
            </figcaption>
          </figure>
          <p className={`${styles.copy} ${styles.delegation}`}>
            {delegation.length === 1 ? delegation[0] : <><span>{delegation[0]}</span>{' '}{delegation.slice(1).join(' ')}</>}
          </p>
        </section>

        <p className={styles.copy}>{outcome}</p>
        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
