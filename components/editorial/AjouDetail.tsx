import type { Project } from '@/lib/content-types';
import { titleText } from '@/lib/title-text';
import { ajouCaseStudy } from '@/lib/ajou-case-study';
import { portfolioCopy } from '@/lib/portfolio-case-copy';
import ContentBody from './ContentBody';
import NextProject from './NextProject';
import ProjectFacts from './ProjectFacts';
import styles from './ajou-detail.module.css';

const artPath = '/editorial/ajou/';
const artwork = {
  hero: { alt: '', desktop: [2160, 984], tablet: [1116, 639], mobile: [590, 908] },
  'intro-home': { alt: '아주대학교 교직원 앱 홈', desktop: [765, 462], tablet: [492, 299], mobile: [530, 310] },
  'intro-staff': { alt: '휴대폰을 함께 보는 의료진', desktop: [765, 462], tablet: [492, 299], mobile: [530, 310] },
  'intro-schedule': { alt: '휴대폰에 표시된 교직원 근무 일정', desktop: [765, 953], tablet: [492, 609], mobile: [530, 691] },
  'phone-approval': { alt: '결재할 문서의 상세 및 승인 화면', desktop: [488, 989], tablet: [316, 666], mobile: [167, 352] },
  'phone-progress': { alt: '전자결재 진행 상태와 결재자 목록', desktop: [488, 989], tablet: [316, 666], mobile: [167, 352] },
  'phone-account': { alt: '내 정보의 겸직 계정 전환 화면', desktop: [488, 989], tablet: [316, 666], mobile: [167, 352] },
  clinic: { alt: '환자별 중심정맥관 관리 기록을 입력하는 태블릿 화면', desktop: [917, 717], tablet: [593, 458], mobile: [530, 415] },
  'clinic-details': { alt: '카테터 상태 선택 항목과 태블릿을 사용하는 의료진', desktop: [614, 721], tablet: [392, 458], mobile: [530, 138] },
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

export default function AjouDetail({ project, nextProject }: { project: Project; nextProject?: Project }) {
  const description = project.description || ajouCaseStudy.description;
  const overview = project.overview || ajouCaseStudy.overview;

  const architecture = portfolioCopy(project, 'architecture', { paragraphs: [ajouCaseStudy.architectureOpening + '\n' + ajouCaseStudy.architecture] }).paragraphs.join('\n').split('\n');
  const account = portfolioCopy(project, 'account', { paragraphs: [ajouCaseStudy.accountIntegration] }).paragraphs.join(' ');
  const clinical = portfolioCopy(project, 'clinical', { paragraphs: [ajouCaseStudy.clinicalWorkflow] }).paragraphs.join(' ');

  return (
    <main className={styles.detail}>
      <section className={styles.hero} data-dark-hero>
        <Artwork name="hero" />
        <div className={styles.heroCopy}>
          <div className={styles.heroMark}>
            <img src={`${artPath}mark.svg`} alt="" width={22} height={42} />
          </div>
          <h1>
            <img src={`${artPath}wordmark.svg`} alt={titleText(project.title)} width={559} height={136} />
          </h1>
          <p className={styles.description}>
            {description === ajouCaseStudy.description
              ? ajouCaseStudy.descriptionLines.map(line => <span key={line}>{line}{' '}</span>)
              : description}
          </p>
        </div>
      </section>

      <div className={styles.body} data-analytics-content-body={project._id}>
        <ProjectFacts fields={[
          ['프로젝트명', project.caseStudyCopy?.projectName || ajouCaseStudy.projectName],
          ['제작 기간', project.period || ajouCaseStudy.period],
          ['제작 범위', project.scope || ajouCaseStudy.scope],
          ['클라이언트', project.client || ajouCaseStudy.client],
        ]} />

        <section className={styles.overview}>
          <div className={styles.introGallery}>
            <div className={styles.introStack}>
              <Artwork name="intro-home" />
              <Artwork name="intro-staff" />
            </div>
            <Artwork name="intro-schedule" />
          </div>
          <div className={styles.overviewCopy}>
            <h2>Overview</h2>
            {overview === ajouCaseStudy.overview
              ? <p>{ajouCaseStudy.overviewLines.map(line => <span key={line}>{line}{' '}</span>)}</p>
              : <p>{overview}</p>}
          </div>
        </section>

        <section className={styles.features} aria-label="교직원 앱 통합과 간호 업무 화면 개선">
          <div className={styles.phones}>
            <Artwork name="phone-approval" />
            <Artwork name="phone-progress" />
            <Artwork name="phone-account" />
          </div>
          <div className={styles.technicalCopy}>
            <p>{architecture.length === 1 ? architecture[0] : <><span>{architecture[0]}</span>{' '}{architecture.slice(1).join(' ')}</>}</p>
            <p>{account}</p>
          </div>
          <div className={styles.clinicGallery}>
            <Artwork name="clinic" />
            <Artwork name="clinic-details" />
          </div>
          <p className={styles.clinicalCopy}>{clinical}</p>
        </section>

        {project.body.length > 0 && <div className="rich-content"><ContentBody blocks={project.body} /></div>}
      </div>
      {nextProject && <NextProject project={nextProject} />}
    </main>
  );
}
