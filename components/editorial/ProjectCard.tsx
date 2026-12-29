import { titleText } from "@/lib/title-text";
import type { Project } from "@/lib/content-types";
import { sanityImageUrl, sanitySrcSet } from "@/lib/sanity-image";

// The listing has a 40px total gutter and a 24px gap between its two columns.
const CARD_SIZES =
  "(max-width: 767px) calc(100vw - 40px), (max-width: 1079px) calc(50vw - 32px), 508px";
const RELATED_CARD_SIZES = "(max-width: 767px) calc(100vw - 80px), 452px";

export default function ProjectCard({
  project,
  listingBrief,
  related = false,
  priority = false,
}: {
  project: Project;
  listingBrief?: string;
  related?: boolean;
  priority?: boolean;
}) {
  const loading = priority ? "eager" : "lazy";
  const locked = project.status !== "public";
  // Only the shared, source-controlled home copy contains markup. Render CMS fallback as text.
  const caption = listingBrief ? (
    <div
      className="listing-brief"
      dangerouslySetInnerHTML={{
        __html: listingBrief
          .replaceAll("h3>", "h2>")
          .replace(
            "프로젝트 보기 →",
            locked ? "상세 내용 준비 중" : "프로젝트 보기 →",
          ),
      }}
    />
  ) : (
    <div className="listing-brief">
      <small>{project.client || project.category}</small>
      <h2>{titleText(project.title)}</h2>
      <p>{project.description || project.service}</p>
      <span>{locked ? "상세 내용 준비 중" : "프로젝트 보기 →"}</span>
    </div>
  );
  const content = (
    <>
      <div className="project-art">
        <img
          className="project-bg"
          src={sanityImageUrl(project.thumbnail?.url, 1040)}
          srcSet={sanitySrcSet(project.thumbnail?.url, [480, 720, 1040, 1440])}
          sizes={related ? RELATED_CARD_SIZES : CARD_SIZES}
          loading={loading}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          alt={project.thumbnail?.alt?.trim() ?? ""}
        />
        <div
          className="project-tint"
          style={{ background: project.tint ?? "rgba(0,0,0,.25)" }}
        />
        {project.logo && (
          <img
            className="project-logo"
            src={sanityImageUrl(project.logo.url, 640)}
            loading={loading}
            decoding="async"
            alt={listingBrief === undefined ? project.title : ""}
            style={{ width: `${((project.logoWidth ?? 240) / 520) * 100}%` }}
          />
        )}
      </div>
      {listingBrief !== undefined ? (
        caption
      ) : (
        <div className="project-overlay">
          <div>
            <div className="project-overlay-title">
              <h2>{titleText(project.title)}</h2>
              {locked && (
                <img
                  src="/editorial/hover-imgLock.svg"
                  alt=""
                  width="28"
                  height="28"
                />
              )}
            </div>
            <p>{locked ? "Coming Soon" : "프로젝트 보기 →"}</p>
          </div>
          <span>{project.category}</span>
        </div>
      )}
    </>
  );
  const className = `project-card${locked ? " is-locked" : ""}${project.slug === "youmes" ? " first-project" : ""}`;
  return (
    <div className={related ? "related-project" : undefined}>
      {locked ? (
        <div
          className={className}
          tabIndex={0}
          role="group"
          aria-label={`${project.title}, 상세 내용 준비 중`}
        >
          {content}
        </div>
      ) : (
        <a
          className={className}
          href={`/portfolio/${project.slug}`}
          aria-label={
            listingBrief === undefined
              ? `${project.title} 프로젝트 보기`
              : undefined
          }
        >
          {content}
        </a>
      )}
      {related && (
        <div className="related-caption">
          <h3>{titleText(project.title)}</h3>
          <p>{project.service}</p>
          <span>{project.category}</span>
          <span>{project.period}</span>
        </div>
      )}
    </div>
  );
}
