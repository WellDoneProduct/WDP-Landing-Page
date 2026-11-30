import YoumesDetail from './YoumesDetail';
import YonseiDetail from './YonseiDetail';
import AjouDetail from './AjouDetail';
import KoreamedixDetail from './KoreamedixDetail';
import CncDetail from './CncDetail';
import HigherDetail from './HigherDetail';
import OperationsProjectDetail from './OperationsProjectDetail';
import { youmesCaseStudy, youmesSlug } from '@/lib/youmes-case-study';
import { yonseiCaseStudy, yonseiSlug } from '@/lib/yonsei-case-study';
import { ajouCaseStudy, ajouSlug } from '@/lib/ajou-case-study';
import { koreamedixCaseStudy, koreamedixSlug } from '@/lib/koreamedix-case-study';
import { cncCaseStudy, cncSlug } from '@/lib/cnc-case-study';
import { higherCaseStudy, higherSlug } from '@/lib/higher-case-study';
import { mediorderCaseStudy, mediorderSlug, nbridgeCaseStudy, nbridgeSlug } from '@/lib/operations-case-studies';

export const caseStudyPages = new Map<string, { Detail: typeof YoumesDetail; description: string; nextProjectSlug?: string }>([
  [youmesSlug, { Detail: YoumesDetail, description: youmesCaseStudy.description }],
  [yonseiSlug, { Detail: YonseiDetail, description: yonseiCaseStudy.description }],
  [ajouSlug, { Detail: AjouDetail, description: ajouCaseStudy.description }],
  [koreamedixSlug, { Detail: KoreamedixDetail, description: koreamedixCaseStudy.description }],
  [cncSlug, { Detail: CncDetail, description: cncCaseStudy.description }],
  [higherSlug, { Detail: HigherDetail, description: higherCaseStudy.description, nextProjectSlug: yonseiSlug }],
  [nbridgeSlug, { Detail: OperationsProjectDetail, description: nbridgeCaseStudy.description, nextProjectSlug: yonseiSlug }],
  [mediorderSlug, { Detail: OperationsProjectDetail, description: mediorderCaseStudy.description, nextProjectSlug: yonseiSlug }],
]);
