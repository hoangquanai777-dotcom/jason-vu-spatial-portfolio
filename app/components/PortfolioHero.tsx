import type { CSSProperties } from "react";
import type { NavigationButton, PortfolioPage } from "../site-config";
import { siteConfig } from "../site-config";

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

export function PortfolioHero({ page }: { page: PortfolioPage }) {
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
        {siteConfig.mark}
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
          <span className="social-nav__label">{siteConfig.socialLabel}</span>
          {siteConfig.socials.map((social) => (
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
