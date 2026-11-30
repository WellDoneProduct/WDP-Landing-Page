import Image from 'next/image';
import type { Project } from '@/lib/content-types';
import { mediorderCaseStudy, nbridgeCaseStudy, nbridgeSlug } from '@/lib/operations-case-studies';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './operations-project.module.css';

type ProjectKey = 'nbridge' | 'mediorder';
type Size = readonly [width: number, height: number];
type Variants = readonly [desktop: Size, tablet: Size, mobile: Size];

const artwork: Record<ProjectKey, Record<string, Variants>> = {
  nbridge: {
    'production': [[1560, 985], [996, 629], [529, 334]],
    'work-orders': [[1560, 824], [996, 526], [529, 280]],
    'inventory': [[1560, 878], [996, 560], [529, 298]],
    'sales': [[1560, 878], [996, 560], [529, 298]],
    'permissions': [[1560, 878], [996, 560], [529, 298]],
    'hero': [[2160, 984], [1116, 639], [590, 908]],
  },
  mediorder: {
    'laptop': [[765, 461], [492, 297], [259, 259]],
    'glass': [[765, 461], [492, 297], [259, 259]],
    'phone': [[765, 953], [492, 608], [530, 608]],
    'order-start': [[1560, 878], [996, 560], [530, 298]],
    'order-complete': [[1560, 878], [996, 560], [530, 298]],
    'product': [[1560, 878], [996, 560], [530, 298]],
    'shipping': [[1560, 878], [996, 560], [530, 298]],
    'brand': [[1560, 878], [996, 560], [530, 298]],
    'hero': [[2160, 984], [1116, 639], [590, 908]],
  },
};

function Artwork({ slug, name, alt }: { slug: ProjectKey; name: string; alt: string }) {
  const [desktop, tablet, mobile] = artwork[slug][name];
  const path = `/editorial/${slug}/${name}-`;
  const isHero = name === 'hero';
  return (
    <picture className={isHero ? styles.heroPhoto : styles.artwork} data-artwork={name}>
      <source media="(max-width: 640px)" width={mobile[0]} height={mobile[1]} srcSet={path + 'mobile.webp'} />
      <source media="(max-width: 1023px)" width={tablet[0]} height={tablet[1]} srcSet={path + 'tablet.webp'} />
      <img src={path + 'desktop.webp'} width={desktop[0]} height={desktop[1]} alt={alt} decoding="async"
        fetchPriority={isHero ? 'high' : undefined} loading={isHero ? undefined : 'lazy'} />
    </picture>
  );
}

function DescriptionLines({ lines }: { lines: string[] }) {
  return lines.map(line => <span key={line}>{line}{' '}</span>);
}

export default function OperationsProjectDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const isNbridge = project.slug === nbridgeSlug;
  const slug = isNbridge ? 'nbridge' : 'mediorder';
  const study = isNbridge ? nbridgeCaseStudy : mediorderCaseStudy;
  const projectName = project.caseStudyCopy?.projectName || study.projectName;
  const description = project.description || study.description;

  return (
    <main className={styles.detail} data-project={slug}>
      <section className={styles.hero} data-dark-hero>
        <Artwork slug={slug} name="hero" alt="" />
        <div className={styles.heroCopy}>
          <div className={styles.brand}>
            {!isNbridge && <div className={styles.mark}><Image src="/editorial/mediorder/mark.svg" width={45} height={20} alt="" unoptimized loading="eager" /></div>}
            <h1 aria-label={projectName}>
              {isNbridge ? <Image src="/editorial/nbridge/wordmark.png" width={541} height={132} alt="" unoptimized loading="eager" />
                : <Image src="/editorial/mediorder/wordmark.svg" width={600} height={63} alt="" unoptimized loading="eager" />}
            </h1>
          </div>
          <p className={styles.description}>
            {description === study.description ? (
              <>
                <span className={styles.wideDescription}><DescriptionLines lines={study.descriptionLines} /></span>
                <span className={styles.mobileDescription}><DescriptionLines lines={study.mobileDescriptionLines} /></span>
              </>
            ) : description}
          </p>
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', projectName],
          ['제작 기간', project.period || study.period],
          ['제작 범위', project.scope || study.scope],
          ['클라이언트', project.client || study.client],
        ]} />

        <section className={styles.overview} aria-labelledby={slug + '-overview'}>
          {!isNbridge && (
            <div className={styles.introGallery}>
              <Artwork slug={slug} name="laptop" alt="노트북에 표시된 메디오더 쇼핑 화면" />
              <Artwork slug={slug} name="glass" alt="" />
              <Artwork slug={slug} name="phone" alt="휴대전화에 표시된 메디오더 상품 목록" />
            </div>
          )}
          <div className={styles.overviewCopy}>
            <h2 id={slug + '-overview'}>Overview</h2>
            <p className={styles.copy}>{project.overview || study.overview}</p>
          </div>
        </section>

        {study.sections.map(section => {
          const { paragraphs } = portfolioCopy(project, section.slot, section);
          return (
            <section key={section.slot} className={styles.feature} aria-label={section.label}>
              <figure className={styles.figure}>
                {section.screens.map(screen => <Artwork key={screen.name} slug={slug} name={screen.name} alt={screen.alt} />)}
                <figcaption>{section.caption}</figcaption>
              </figure>
              <div className={styles.copy}>{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
            </section>
          );
        })}

        {!isNbridge && <Artwork slug={slug} name="brand" alt="메디오더의 주요 모바일 쇼핑 화면을 담은 브랜드 이미지" />}
        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
