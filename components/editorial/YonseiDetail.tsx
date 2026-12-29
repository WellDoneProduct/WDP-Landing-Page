import { projectTerms } from '@/lib/project-meta';
import Image from 'next/image';
import type { Project } from '@/lib/content-types';
import { titleText } from '@/lib/title-text';
import { yonseiCaseStudy } from '@/lib/yonsei-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './yonsei-detail.module.css';

const artPath = '/editorial/yonsei/';
const artwork = {
  hero: { alt: '', width: 2160, height: 984 },
  workshop: { alt: '지도에 지역 문제를 표시하는 리빙랩 워크숍', width: 764, height: 462 },
  people: { alt: '기후적응 문제를 함께 논의하는 참여자 일러스트', width: 764, height: 462 },
  'landing-laptop': { alt: '노트북으로 본 기후적응 리빙랩 안내 화면', width: 767, height: 953 },
  'assistant-start': { alt: '대화 상황을 선택하는 리빙랩 도우미 화면', width: 1560, height: 734 },
  'assistant-answer': { alt: '답변과 인용 자료를 함께 보여 주는 리빙랩 도우미', width: 1560, height: 737 },
  inventory: { alt: '사례 및 자료를 분류하고 검색하는 인벤토리 화면', width: 1560, height: 276 },
  toolkit: { alt: '활동별 작성 단계와 사업계획서 예시를 보여 주는 툴킷', width: 1560, height: 878 },
} as const;

function Artwork({ name }: { name: keyof typeof artwork }) {
  const { alt, width, height } = artwork[name];
  const isHero = name === 'hero';
  return (
    <picture className={isHero ? styles.heroPhoto : styles.artwork}>
      <source media="(max-width: 640px)" srcSet={`${artPath}${name}-mobile.webp`} />
      <source media="(max-width: 1023px)" srcSet={`${artPath}${name}-tablet.webp`} />
      <img src={`${artPath}${name}.webp`} alt={alt} width={width} height={height}
        fetchPriority={isHero ? 'high' : undefined} loading={isHero ? undefined : 'lazy'} decoding="async" />
    </picture>
  );
}

function FeatureCopy({ feature }: { feature: typeof yonseiCaseStudy.assistant }) {
  return (
    <div className={styles.copy}>
      <p>
        {feature.paragraphs.map(paragraph => <span key={paragraph}>{paragraph}{' '}</span>)}
      </p>
      <ul>
        {feature.points.map(point => <li key={point}>{point}</li>)}
      </ul>
    </div>
  );
}

export default function YonseiDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const description = project.description || yonseiCaseStudy.description;
  const defaultDescription = description === yonseiCaseStudy.description;
  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <Artwork name="hero" />
        <div className={styles.heroCopy}>
          <h1>
            <Image src={`${artPath}hero-wordmark.svg`} alt={titleText(project.title)} width={720} height={69} unoptimized />
          </h1>
          <p className={defaultDescription ? styles.heroDescription : undefined}>{description}</p>
          {defaultDescription && <p className={styles.heroDescriptionMobile}>{yonseiCaseStudy.mobileDescription}</p>}
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', project.caseStudyCopy?.projectName || yonseiCaseStudy.projectName],
          ...projectTerms(project.slug, project.period || yonseiCaseStudy.period),
          ['제작 범위', project.scope || yonseiCaseStudy.scope],
          ['클라이언트', project.client || yonseiCaseStudy.client],
        ]} />

        <section className={styles.overview}>
          <div className={styles.overviewGallery}>
            <div className={styles.artStack}>
              <Artwork name="workshop" />
              <Artwork name="people" />
            </div>
            <Artwork name="landing-laptop" />
          </div>
          <div className={styles.copy}>
            <h2>Overview</h2>
            <p>{project.overview || yonseiCaseStudy.overview}</p>
          </div>
        </section>

        <section className={styles.assistant} aria-label="리빙랩 도우미">
          <div className={styles.artStack}>
            <Artwork name="assistant-start" />
            <Artwork name="assistant-answer" />
          </div>
          <FeatureCopy feature={portfolioCopy(project, 'assistant', yonseiCaseStudy.assistant)} />
        </section>

        <section className={styles.feature} aria-label="인벤토리">
          <Artwork name="inventory" />
          <FeatureCopy feature={portfolioCopy(project, 'inventory', yonseiCaseStudy.inventory)} />
        </section>

        <section className={styles.feature} aria-label="툴킷">
          <div className={styles.artStack}>
            <Artwork name="toolkit" />
            <img className={styles.mobileSteps} src={`${artPath}toolkit-steps-mobile.webp`}
              alt="준비·기획, 공동창조, 실험·검증, 실현화 4단계" width="530" height="175" loading="lazy" decoding="async" />
          </div>
          <FeatureCopy feature={portfolioCopy(project, 'toolkit', yonseiCaseStudy.toolkit)} />
        </section>

        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
