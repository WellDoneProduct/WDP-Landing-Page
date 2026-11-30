import type { Project } from '@/lib/content-types';
import { titleText } from '@/lib/title-text';
import { cncCaseStudy } from '@/lib/cnc-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './cnc-detail.module.css';

const artPath = '/editorial/cnc/';
const artwork = {
  hero: { alt: '', desktop: [2160, 984], tablet: [1116, 639], mobile: [590, 908] },
  arti: { alt: 'A.R.T.I 미술적성검사의 시작, 문항, 결과 화면', desktop: [1560, 878], tablet: [996, 561], mobile: [530, 298] },
  creal: { alt: 'C-REAL에서 만든 입시미술 연구작과 스케치 생성 화면', desktop: [1560, 878], tablet: [996, 561], mobile: [530, 298] },
  gallery: { alt: '미술 수상작을 둘러볼 수 있는 C&C 미술학원 웹사이트 갤러리', desktop: [1560, 734], tablet: [996, 469], mobile: [530, 249] },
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

function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map(line => <span key={line}>{line}{' '}</span>);
}

export default function CncDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const study = cncCaseStudy;
  const description = project.description || study.description;
  const overview = project.overview || study.overview;

  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <Artwork name="hero" />
        <div className={styles.heroCopy}>
          <div className={styles.brand}>
            <div className={styles.heroMark}>
              <img src={`${artPath}mark.svg`} width={45} height={47} alt="" />
            </div>
            <h1 aria-label={titleText(project.title)}>
              <img src={`${artPath}wordmark.svg`} width={332} height={125} alt="" />
              <img src={`${artPath}wordmark-ko.svg`} width={321} height={79} alt="" />
            </h1>
          </div>
          <p className={styles.description}>
            {description === study.description ? (
              <>
                <span className={styles.wideDescription}><Lines lines={study.descriptionLines} /></span>
                <span className={styles.mobileDescription}><Lines lines={study.mobileDescriptionLines} /></span>
              </>
            ) : description}
          </p>
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', project.caseStudyCopy?.projectName || study.projectName],
          ['제작 기간', project.period || study.period],
          ['제작 범위', project.scope || study.scope],
          ['클라이언트', project.client || study.client],
        ]} />

        <section className={styles.overview}>
          <Artwork name="arti" />
          <div className={styles.overviewCopy}>
            <h2>Overview</h2>
            <p className={styles.copy}>
              {overview === study.overview ? <Lines lines={study.overviewLines} /> : overview}
            </p>
          </div>
        </section>

        <section className={styles.feature} aria-label="C-REAL 연구작 생성">
          <Artwork name="creal" />
          <div className={styles.crealCopy}>
            <p className={styles.copy}><Lines lines={portfolioCopy(project, 'training', { paragraphs: [study.training.join('\n')] }).paragraphs.flatMap(paragraph => paragraph.split('\n'))} /></p>
            <p className={styles.copy}><Lines lines={portfolioCopy(project, 'composition', { paragraphs: [study.composition.join('\n')] }).paragraphs.flatMap(paragraph => paragraph.split('\n'))} /></p>
          </div>
        </section>

        <section className={styles.feature} aria-label="공식 웹사이트와 미술적성검사">
          <Artwork name="gallery" />
          <p className={styles.copy}><Lines lines={portfolioCopy(project, 'website', { paragraphs: [study.website.join('\n')] }).paragraphs.flatMap(paragraph => paragraph.split('\n'))} /></p>
        </section>

        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
