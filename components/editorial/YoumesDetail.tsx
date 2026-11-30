import type { Project } from '@/lib/content-types';
import { titleText } from '@/lib/title-text';
import { youmesCaseStudy } from '@/lib/youmes-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './youmes-detail.module.css';

const artPath = '/editorial/youmes/';
const galleryPhotos = [
  { name: 'heart', alt: 'Youmes 로고를 담은 분홍색 하트 오브제', width: 765, height: 462 },
  { name: 'desktop-app', alt: '데스크톱에서 본 Youmes 팬 커뮤니티', width: 765, height: 462 },
  { name: 'phone-app', alt: 'Youmes 앱의 작품 정보와 캐릭터 커뮤니티 화면', width: 765, height: 953 },
  { name: 'phone-photo', alt: '휴대폰에 열린 Youmes 작품 피드', width: 917, height: 717 },
  { name: 'fan-letter', alt: '파란 편지지에 담긴 팬레터', width: 614, height: 344 },
  { name: 'confetti', alt: '', width: 614, height: 344 },
] as const;

function ProjectArtwork({ photo }: { photo: (typeof galleryPhotos)[number] }) {
  return (
    <picture className={styles.artwork}>
      <source media="(max-width: 640px)" srcSet={`${artPath}${photo.name}-mobile.webp`} />
      <source media="(max-width: 1023px)" srcSet={`${artPath}${photo.name}-tablet.webp`} />
      <img src={`${artPath}${photo.name}.webp`} alt={photo.alt} width={photo.width} height={photo.height}
        loading="lazy" decoding="async" />
    </picture>
  );
}

export default function YoumesDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const description = project.description || youmesCaseStudy.description;
  const details = [
    ['프로젝트명', project.caseStudyCopy?.projectName || titleText(project.title)],
    ['제작 기간', project.period || youmesCaseStudy.period],
    ['제작 범위', project.scope || youmesCaseStudy.scope],
    ['클라이언트', project.client || youmesCaseStudy.client],
  ] as const;
  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <picture className={styles.heroPhoto}>
          <source media="(max-width: 640px)" srcSet={`${artPath}hero-photo-mobile.webp`} />
          <source media="(max-width: 1023px)" srcSet={`${artPath}hero-photo-tablet.webp`} />
          <img src={`${artPath}hero-photo.webp`} alt="" width="2160" height="984" fetchPriority="high" decoding="async" />
        </picture>
        <div className={styles.heroCopy}>
          <div className={styles.heroMark}>
            <img src={`${artPath}mark.svg`} alt="" width="35" height="40" />
          </div>
          <h1>
            <img className={styles.heroWordmark} src={`${artPath}wordmark.svg`}
              alt={titleText(project.title)} width="616" height="120" />
          </h1>
          <p>{description}</p>
        </div>
      </section>
      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={details} />
        <section className={styles.overview}>
          <div className={styles.overviewGallery}>
            <div className={styles.galleryStack}>
              <ProjectArtwork photo={galleryPhotos[0]} />
              <ProjectArtwork photo={galleryPhotos[1]} />
            </div>
            <ProjectArtwork photo={galleryPhotos[2]} />
          </div>
          <div className={styles.overviewCopy}>
            <h2>Overview</h2>
            <p>{project.overview || youmesCaseStudy.overview}</p>
          </div>
        </section>
        <section className={styles.features} aria-label="팬레터와 디지털 포토카드">
          <img className={styles.flow} src={`${artPath}fan-letter-flow.webp`}
            alt="팬레터 수신인 선택부터 편지 작성, 전송, 답장 확인까지의 흐름"
            width="1560" height="878" loading="lazy" decoding="async" />
          <p>{portfolioCopy(project, 'fan-letters', { paragraphs: [youmesCaseStudy.features] }).paragraphs.join(' ')}</p>
          <div className={styles.featureGallery}>
            <ProjectArtwork photo={galleryPhotos[3]} />
            <div className={styles.galleryStack}>
              <ProjectArtwork photo={galleryPhotos[4]} />
              <ProjectArtwork photo={galleryPhotos[5]} />
            </div>
          </div>
        </section>
        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
