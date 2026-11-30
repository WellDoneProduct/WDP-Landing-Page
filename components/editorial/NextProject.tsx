import type { Project } from '@/lib/content-types';
import { sanityImageUrl, sanitySrcSet } from '@/lib/sanity-image';
import { titleText } from '@/lib/title-text';
import styles from './next-project.module.css';

export default function NextProject({ project, className }: { project: Project; className?: string }) {
  const title = titleText(project.title);
  const thumbnail = project.thumbnail?.url;
  const classes = className ? `${styles.next} ${className}` : styles.next;
  const content = (
    <>
      {thumbnail && (
        <img className={styles.nextImage} src={sanityImageUrl(thumbnail, 1440)}
          srcSet={sanitySrcSet(thumbnail, [480, 768, 1040, 1440, 1920])}
          sizes="100vw" loading="lazy" decoding="async" alt="" />
      )}
      <span className={styles.nextTint} style={{ background: project.tint || 'rgba(0,32,101,.5)' }} aria-hidden="true" />
      <span className={styles.nextHover} aria-hidden="true" />
      <div className={styles.nextCopy}>
        <p>다음 프로젝트</p>
        <h2>{title}</h2>
      </div>
    </>
  );
  return project.status === 'public' ? (
    <a className={classes} href={`/portfolio/${project.slug}`}>{content}</a>
  ) : (
    <section className={classes}>{content}</section>
  );
}
