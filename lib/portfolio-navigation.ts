import type { Project } from './content-types';

export function getNextPortfolioProject(projects: Project[], currentSlug: string): Project | undefined {
  const publicProjects = projects.filter(project => project.status === 'public');
  const currentIndex = publicProjects.findIndex(project => project.slug === currentSlug);

  if (currentIndex < 0 || publicProjects.length < 2) return undefined;
  return publicProjects[(currentIndex + 1) % publicProjects.length];
}
