import { SiteHeader } from '@/components/editorial/SiteChrome';
import { pageMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/content';
import ProjectDetail from '@/components/editorial/ProjectDetail';
import { caseStudyPages } from '@/components/editorial/portfolio-case-pages';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = async () => ((await getProjects()) ?? []).filter(project => project?.slug && project.status === 'public').map(project => ({ slug: project.slug }));
export async function generateMetadata({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) return { title: '프로젝트를 찾을 수 없습니다', robots: { index: false } };
  const defaults = caseStudyPages.get(project.slug);
  const description = project.description || defaults?.description || '';
  return pageMetadata(`${project.title} | 웰던프로덕트`, description.replaceAll('\n', ' '), `/portfolio/${project.slug}`, project.heroImage?.url || project.thumbnail?.url);
}
export default async function PortfolioDetail({ params }: Props) {
  const project = await getProject((await params).slug); if (!project) notFound();
  const projects = await getProjects();
  const caseStudy = caseStudyPages.get(project.slug);
  if (caseStudy) {
    const { Detail: CaseStudy, nextProjectSlug } = caseStudy;
    const index = projects.findIndex(candidate => candidate._id === project._id);
    const nextProject = nextProjectSlug
      ? projects.find(candidate => candidate.slug === nextProjectSlug)
      : index >= 0 ? projects[index + 1] : undefined;
    return <><SiteHeader theme="hero" /><CaseStudy project={project} nextProject={nextProject} /></>;
  }
  const related = projects.filter(p => p._id !== project._id && (!project.related?.length || project.related.includes(p._id)));
  return <><SiteHeader theme="hero" /><ProjectDetail project={project} related={related} /></>;
}
