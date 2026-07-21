import type { CSSProperties } from "react";
import type {
  NavigationButton,
  PortfolioPage,
  PortfolioProject,
  SiteConfig,
} from "../site-config";

type CSSVariables = CSSProperties & Record<`--${string}`, string>;

function buttonVariables(button: NavigationButton): CSSVariables {
  return {
    "--button-color": button.style.color,
    "--button-background": button.style.background,
    "--button-border": button.style.borderColor,
    "--button-hover-color": button.style.hoverColor,
    "--button-hover-background": button.style.hoverBackground,
    "--button-font-size": button.style.fontSize,
    "--button-height": button.style.height,
    "--button-padding": button.style.padding,
    "--button-radius": button.style.radius,
  };
}

function linkTarget(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
}

export function PortfolioHero({ page, site }: { page: PortfolioPage; site: SiteConfig }) {
  const pageVariables: CSSVariables = {
    "--page-text": page.textColor,
    "--page-fallback": page.background.fallback,
    "--page-overlay": page.background.overlay,
    "--background-position": page.background.position,
  };

  const backgroundStyle: CSSProperties = page.background.image
    ? { backgroundImage: `url("${page.background.image}")` }
    : {};

  return (
    <main
      className={`portfolio-page portfolio-page--${page.align}`}
      style={pageVariables}
    >
      <div
        className="portfolio-page__background"
        style={backgroundStyle}
        aria-hidden="true"
      />
      <div className="portfolio-page__overlay" aria-hidden="true" />
      <div className="portfolio-page__grain" aria-hidden="true" />

      <a className="site-mark" href="/" aria-label="Go to portfolio home">
        {site.mark}
      </a>
      <p className="page-index">{page.pageLabel}</p>

      <section className="hero-shell" aria-labelledby={`title-${page.slug}`}>
        <div className="hero-content">
          {page.eyebrow ? <p className="hero-eyebrow">{page.eyebrow}</p> : null}
          <h1 className="hero-title" id={`title-${page.slug}`}>
            {page.titleLines.map((line) => (
              <span className="hero-title__line" key={line}>
                {line}
              </span>
            ))}
          </h1>
          <p className="hero-subtitle">
            {page.subtitleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          {page.description ? (
            <p className="hero-description">{page.description}</p>
          ) : null}

          <nav className="nav-buttons" aria-label="Portfolio sections">
            {page.buttons.map((button) => (
              <a
                className="nav-button"
                href={button.href}
                key={`${button.href}-${button.text}`}
                style={buttonVariables(button)}
                aria-label={button.ariaLabel ?? button.text}
                {...linkTarget(button.href)}
              >
                {button.text}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {page.background.credit ? (
        <p className="photo-credit">{page.background.credit}</p>
      ) : null}

      {page.showSocials ? (
        <nav className="social-nav" aria-label="Social links">
          <span className="social-nav__label">{site.socialLabel}</span>
          {site.socials.map((social) => (
            <a
              className="social-link"
              href={social.href}
              key={social.label}
              aria-label={social.label}
              title={social.label}
              {...linkTarget(social.href)}
            >
              {social.shortLabel}
            </a>
          ))}
        </nav>
      ) : null}
    </main>
  );
}

export function PortfolioCollection({
  page,
  site,
}: {
  page: PortfolioPage;
  site: SiteConfig;
}) {
  const pageVariables: CSSVariables = {
    "--page-text": page.textColor,
    "--page-fallback": page.background.fallback,
    "--page-overlay": page.background.overlay,
    "--background-position": page.background.position,
  };
  const backgroundStyle: CSSProperties = page.background.image
    ? { backgroundImage: `url("${page.background.image}")` }
    : {};

  return (
    <main className="collection-page" style={pageVariables}>
      <header className="collection-hero">
        <div
          className="collection-hero__background"
          style={backgroundStyle}
          aria-hidden="true"
        />
        <div className="collection-hero__overlay" aria-hidden="true" />
        <a className="collection-mark" href="/" aria-label="Go to portfolio home">
          {site.mark}
        </a>
        <p className="collection-index">{page.pageLabel}</p>

        <div className="collection-hero__content">
          {page.eyebrow ? <p className="collection-eyebrow">{page.eyebrow}</p> : null}
          <h1>
            {page.titleLines.map((line, index) => (
              <span key={`${line}-${index}`}>{line}</span>
            ))}
          </h1>
          <p className="collection-subtitle">{page.subtitleLines.join(" · ")}</p>
          {page.description ? <p className="collection-description">{page.description}</p> : null}
          {page.buttons.length ? (
            <nav className="collection-actions" aria-label="Collection links">
              {page.buttons.map((button) => (
                <a
                  href={button.href}
                  key={`${button.href}-${button.text}`}
                  style={buttonVariables(button)}
                  {...linkTarget(button.href)}
                >
                  {button.text}
                </a>
              ))}
            </nav>
          ) : null}
        </div>

        <a className="collection-scroll" href="#projects" aria-label="Scroll to projects">
          <span>View projects</span>
          <i aria-hidden="true" />
        </a>
      </header>

      <section className="project-index" id="projects" aria-labelledby="project-index-title">
        <div className="project-index__heading" data-reveal>
          <p>{page.eyebrow ?? "Selected work"}</p>
          <h2 id="project-index-title">Projects</h2>
          <span>{String(page.projects.length).padStart(2, "0")}</span>
        </div>

        {page.projects.length ? (
          <div className="project-grid">
            {page.projects.map((project, index) => {
              const cover = project.coverImage ?? project.images[0]?.url;
              return (
                <a
                  className="project-card"
                  href={`/${page.slug}/${project.slug}`}
                  key={project.slug}
                  data-reveal
                >
                  <div className="project-card__image">
                    {cover ? (
                      <img
                        src={cover}
                        alt={project.images[0]?.alt || `${project.title} cover`}
                        style={{ objectPosition: project.coverPosition }}
                      />
                    ) : (
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    )}
                  </div>
                  <div className="project-card__meta">
                    <div>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <h3>{project.title}</h3>
                    </div>
                    {project.subtitle ? <p>{project.subtitle}</p> : null}
                    {project.year ? <small>{project.year}</small> : null}
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="project-index__empty">
            <p>No projects yet.</p>
            <span>Add your first project in Portfolio Studio.</span>
          </div>
        )}
      </section>

      <CollectionFooter site={site} showSocials={page.showSocials} />
    </main>
  );
}

export function PortfolioProjectDetail({
  collection,
  project,
  site,
}: {
  collection: PortfolioPage;
  project: PortfolioProject;
  site: SiteConfig;
}) {
  const cover = project.coverImage ?? project.images[0]?.url;

  return (
    <main className="project-detail-page">
      <header className="project-detail-nav" data-reveal>
        <a href="/">{site.mark}</a>
        <a href={`/${collection.slug}`}>← {collection.eyebrow ?? "Projects"}</a>
      </header>

      <section className="project-detail-hero">
        <div className="project-detail-hero__meta" data-reveal>
          <p>{project.year ?? collection.eyebrow ?? "Selected project"}</p>
          <h1>{project.title}</h1>
          {project.subtitle ? <h2>{project.subtitle}</h2> : null}
          {project.description ? <p>{project.description}</p> : null}
        </div>
        {cover ? (
          <div className="project-detail-cover" data-reveal>
            <img
              src={cover}
              alt={project.images[0]?.alt || `${project.title} cover`}
              style={{ objectPosition: project.coverPosition }}
            />
          </div>
        ) : null}
      </section>

      {project.images.length ? (
        <section className="project-gallery" aria-label={`${project.title} image gallery`}>
          {project.images.map((image, index) => (
            <figure key={`${image.url}-${index}`} data-reveal>
              <img src={image.url} alt={image.alt} loading={index > 1 ? "lazy" : undefined} />
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          ))}
        </section>
      ) : (
        <section className="project-gallery-empty">
          <p>Gallery coming soon.</p>
        </section>
      )}

      <div className="next-project-link" data-reveal>
        <a href={`/${collection.slug}`}>← Back to all {collection.eyebrow ?? "projects"}</a>
      </div>
      <CollectionFooter site={site} showSocials={collection.showSocials} />
    </main>
  );
}

function CollectionFooter({ site, showSocials }: { site: SiteConfig; showSocials: boolean }) {
  return (
    <footer className="collection-footer" data-reveal>
      <a href="/">{site.mark}</a>
      {showSocials ? (
        <nav aria-label="Social links">
          {site.socials.map((social) => (
            <a href={social.href} key={social.label} {...linkTarget(social.href)}>
              {social.label}
            </a>
          ))}
        </nav>
      ) : null}
    </footer>
  );
}
