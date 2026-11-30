import type { PortfolioCopySection, Project } from './content-types';
import { higherSlug } from './higher-case-study';
import { mediorderSlug, nbridgeSlug } from './operations-case-studies';

export const designedPortfolioSlugs = ['youmes', 'yonsei', 'ajou', 'koreamedix', 'cnc', higherSlug, nbridgeSlug, mediorderSlug];

export function portfolioCopy(project: Project, slot: string, defaults: Omit<PortfolioCopySection, 'slot'>) {
  const section = project.caseStudyCopy?.sections?.find(entry => entry.slot === slot);
  return { paragraphs: section?.paragraphs?.length ? section.paragraphs : defaults.paragraphs, points: section?.points ?? defaults.points ?? [] };
}
