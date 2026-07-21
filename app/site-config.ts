/**
 * EDIT THIS FILE to customize the portfolio.
 * Every visible title, button, link, color and background is collected here.
 */

export type NavigationButton = {
  text: string;
  href: string;
  ariaLabel?: string;
  style: {
    color: string;
    background: string;
    borderColor: string;
    hoverColor: string;
    hoverBackground: string;
    fontSize: string;
    height: string;
    padding: string;
    radius: string;
  };
};

export type SocialLink = {
  label: string;
  shortLabel: string;
  href: string;
};

export type ProjectImage = {
  url: string;
  alt: string;
  caption?: string;
};

export type PortfolioProject = {
  slug: string;
  title: string;
  subtitle?: string;
  year?: string;
  description?: string;
  coverImage?: string;
  coverPosition: string;
  images: ProjectImage[];
};

export type PortfolioPage = {
  slug: string;
  pageLabel: string;
  eyebrow?: string;
  titleLines: string[];
  subtitleLines: string[];
  description?: string;
  align: "left" | "center";
  textColor: string;
  background: {
    image?: string;
    position: string;
    fallback: string;
    overlay: string;
    credit?: string;
  };
  buttons: NavigationButton[];
  projects: PortfolioProject[];
  showSocials: boolean;
};

export type SiteConfig = {
  mark: string;
  socialLabel: string;
  socials: SocialLink[];
  home: PortfolioPage;
  pages: PortfolioPage[];
};

const pill = {
  color: "#171814",
  background: "rgba(255, 255, 255, 0.34)",
  borderColor: "rgba(23, 24, 20, 0.55)",
  hoverColor: "#ffffff",
  hoverBackground: "#171814",
  fontSize: "0.7rem",
  height: "3.15rem",
  padding: "0.75rem 1.25rem",
  radius: "999px",
};

export const siteConfig: SiteConfig = {
  // Small logo/wordmark in the top-left corner.
  mark: "JASON VU / PORTFOLIO",
  socialLabel: "Connect",

  // Edit the three destinations below. Duplicate an item to add more socials.
  socials: [
    {
      label: "LinkedIn",
      shortLabel: "in",
      href: "https://www.linkedin.com/",
    },
    {
      label: "Instagram",
      shortLabel: "ig",
      href: "https://www.instagram.com/",
    },
    {
      label: "Gmail",
      shortLabel: "@",
      href: "mailto:hello@example.com",
    },
  ],

  home: {
    slug: "home",
    pageLabel: "Portfolio / 2026",
    // Add as many title or subtitle lines as you need.
    titleLines: ["JASON VU"],
    subtitleLines: [
      "Spatial designer and photographer",
      "from New Zealand and the United States",
    ],
    align: "center",
    textColor: "#171814",
    background: {
      // Put replacement images in /public/backgrounds, then edit this path.
      image: "/backgrounds/home.jpg",
      position: "center 58%",
      fallback: "#a9ada8",
      overlay:
        "linear-gradient(180deg, rgba(240,242,240,.16) 0%, rgba(228,226,213,.03) 45%, rgba(228,217,194,.23) 100%)",
      credit: "Photo: Masanao Tomomatsu / Unsplash",
    },
    // Duplicate, remove or reorder any button. Every button can have its own style.
    buttons: [
      {
        text: "Landscape planning & design",
        href: "/landscape-planning-design",
        style: { ...pill },
      },
      {
        text: "Spatial design",
        href: "/spatial-design",
        style: { ...pill },
      },
      {
        text: "Photography",
        href: "/photography",
        style: { ...pill },
      },
    ],
    projects: [],
    showSocials: true,
  },

  // Each object below becomes a page. Duplicate one and give it a new slug.
  pages: [
    {
      slug: "landscape-planning-design",
      pageLabel: "01 / Selected practice",
      eyebrow: "Landscape planning & design",
      titleLines: ["LANDSCAPES", "FOR DAILY LIFE"],
      subtitleLines: ["Planning systems, public space and place-led design"],
      description:
        "Use this page as a project index or replace it with a single case study. The background, copy and links are controlled in site-config.ts.",
      align: "left",
      textColor: "#f5f3ea",
      background: {
        image: "/backgrounds/home.jpg",
        position: "center 80%",
        fallback: "#38463b",
        overlay:
          "linear-gradient(90deg, rgba(20,29,23,.79) 0%, rgba(20,29,23,.45) 48%, rgba(20,29,23,.16) 100%)",
        credit: "Template project page",
      },
      buttons: [
        {
          text: "Back to home",
          href: "/",
          style: {
            ...pill,
            color: "#f5f3ea",
            borderColor: "rgba(245,243,234,.62)",
            background: "rgba(15,22,17,.16)",
            hoverColor: "#20251f",
            hoverBackground: "#f5f3ea",
          },
        },
      ],
      projects: [
        {
          slug: "lyall-bay-lookout",
          title: "Lyall Bay Lookout",
          subtitle: "Coastal public-space and lookout proposal",
          year: "Selected project",
          description:
            "Replace this text with the project brief, your role, design process and outcome.",
          coverImage: "/backgrounds/home.jpg",
          coverPosition: "center 72%",
          images: [
            {
              url: "/backgrounds/home.jpg",
              alt: "Lyall Bay Lookout project cover",
              caption: "Replace this image in Portfolio Studio.",
            },
          ],
        },
        {
          slug: "new-landscape-project",
          title: "New landscape project",
          subtitle: "Add your next planning or landscape project",
          year: "Template",
          description: "Use Portfolio Studio to rename this project and upload your work.",
          coverImage: "/backgrounds/home.jpg",
          coverPosition: "center 58%",
          images: [],
        },
      ],
      showSocials: true,
    },
    {
      slug: "spatial-design",
      pageLabel: "02 / Selected practice",
      eyebrow: "Spatial design",
      titleLines: ["SPACE, LIGHT", "& MATERIAL"],
      subtitleLines: ["Interiors, installations and spatial narratives"],
      description:
        "Add a cover image for each job, then link this page to deeper case studies whenever you are ready.",
      align: "left",
      textColor: "#f6f2e8",
      background: {
        image: "/backgrounds/home.jpg",
        position: "center 70%",
        fallback: "#2d2825",
        overlay:
          "linear-gradient(90deg, rgba(32,25,21,.84) 0%, rgba(49,39,31,.58) 48%, rgba(37,30,24,.28) 100%), linear-gradient(180deg, rgba(91,65,38,.12), rgba(21,18,16,.28))",
        credit: "Template project page",
      },
      buttons: [
        {
          text: "Back to home",
          href: "/",
          style: {
            ...pill,
            color: "#f6f2e8",
            borderColor: "rgba(246,242,232,.62)",
            background: "rgba(30,22,18,.18)",
            hoverColor: "#24201d",
            hoverBackground: "#f6f2e8",
          },
        },
      ],
      projects: [
        {
          slug: "new-spatial-project",
          title: "New spatial project",
          subtitle: "Interior, installation or spatial narrative",
          year: "Template",
          description: "Add the project story, your contribution and a full image gallery.",
          coverImage: "/backgrounds/home.jpg",
          coverPosition: "center 66%",
          images: [],
        },
      ],
      showSocials: true,
    },
    {
      slug: "photography",
      pageLabel: "03 / Selected practice",
      eyebrow: "Photography",
      titleLines: ["OBSERVATIONS", "IN BETWEEN"],
      subtitleLines: ["Landscapes, built form and overlooked details"],
      description:
        "Replace this cover with your own photograph and turn the page into a gallery, series or visual journal.",
      align: "left",
      textColor: "#f7f5ee",
      background: {
        image: "/backgrounds/home.jpg",
        position: "center 51%",
        fallback: "#1f292d",
        overlay:
          "linear-gradient(90deg, rgba(17,26,31,.82) 0%, rgba(19,31,38,.52) 48%, rgba(17,27,33,.2) 100%), linear-gradient(180deg, rgba(54,95,115,.1), rgba(9,15,18,.25))",
        credit: "Template project page",
      },
      buttons: [
        {
          text: "Back to home",
          href: "/",
          style: {
            ...pill,
            color: "#f7f5ee",
            borderColor: "rgba(247,245,238,.62)",
            background: "rgba(14,22,26,.18)",
            hoverColor: "#172126",
            hoverBackground: "#f7f5ee",
          },
        },
      ],
      projects: [
        {
          slug: "new-photography-series",
          title: "New photography series",
          subtitle: "Landscapes, built form and overlooked details",
          year: "Template",
          description: "Upload a cover and arrange the photographs in the order you want.",
          coverImage: "/backgrounds/home.jpg",
          coverPosition: "center 51%",
          images: [],
        },
      ],
      showSocials: true,
    },
  ],
};

export const homePage = siteConfig.home;

export function getPage(slug: string) {
  return siteConfig.pages.find((page) => page.slug === slug);
}
