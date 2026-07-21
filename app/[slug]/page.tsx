import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioCollection } from "../components/PortfolioHero";
import { siteConfig } from "../site-config";
import { getSiteContent } from "../../lib/cms-storage";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return siteConfig.pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const site = await getSiteContent();
  const page = site.pages.find((item) => item.slug === slug);

  if (!page) {
    return {};
  }

  const title = page.titleLines.join(" ");
  const description = page.description ?? page.subtitleLines.join(" ");

  return { title, description };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const site = await getSiteContent();
  const page = site.pages.find((item) => item.slug === slug);

  if (!page) {
    notFound();
  }

  return <PortfolioCollection page={page} site={site} />;
}
