import { titleText } from '@/lib/title-text';
import type { Project } from '@/lib/content-types';
import { sanityImageUrl } from '@/lib/sanity-image';
import ContentBody from './ContentBody';
import ProjectCard from './ProjectCard';
import NextProject from './NextProject';

export default function ProjectDetail({ project, related, nextProject, preview = false }: {
  project: Project;
  related: Project[];
  nextProject?: Project;
  preview?: boolean;
}) {
  return <main className="project-detail"><section className="project-hero" data-dark-hero><div className="project-glow" /><div className="editorial-container project-hero-inner"><div className="project-intro"><p className="project-service">{project.service}</p><h1>{titleText(project.title)}</h1><p className="project-description">{project.description}</p><div className="project-tags">{project.tags.map(tag => <span key={tag}>#{tag}</span>)}</div></div><div className={`project-hero-image${preview && !project.heroImage ? ' design-placeholder' : ''}`}>{project.heroImage && <picture>{project.heroMobileImage && <source media="(max-width: 767px)" srcSet={sanityImageUrl(project.heroMobileImage.url, 400)} />}<img src={sanityImageUrl(project.heroImage.url, 800)} alt={project.heroImage.alt ?? ''} fetchPriority="high" decoding="async" /></picture>}</div></div></section><div className="editorial-container project-body" data-analytics-content-body={project._id}><dl className="project-facts">{[['프로젝트 카테고리', project.category], ['프로젝트 기간', project.period], ['프로젝트 범위', project.scope], ['클라이언트', project.client]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><section className="project-overview"><h2>Overview</h2><p>{project.overview}</p></section><div className="project-content rich-content"><ContentBody blocks={project.body} /></div></div>{related.length > 0 && <section className="related-projects"><h2 className="editorial-container">다른 프로젝트 둘러보기</h2><div className="related-track">{related.map(p => <ProjectCard key={p._id} project={p} related />)}</div></section>}
    {nextProject && <NextProject project={nextProject} />}
  </main>;
}
