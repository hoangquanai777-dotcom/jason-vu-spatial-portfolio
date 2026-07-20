import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioHero } from "../components/PortfolioHero";
import { getPage, siteConfig } from "../site-config";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return siteConfig.pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) {
    return {};
  }

  const title = page.titleLines.join(" ");
  const description = page.description ?? page.subtitleLines.join(" ");

  return { title, description };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) {
    notFound();
  }

  return <PortfolioHero page={page} />;
}
