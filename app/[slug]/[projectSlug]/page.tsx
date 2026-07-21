import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortfolioProjectDetail } from "../../components/PortfolioHero";
import { getSiteContent } from "../../../lib/cms-storage";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string; projectSlug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, projectSlug } = await params;
  const site = await getSiteContent();
  const collection = site.pages.find((item) => item.slug === slug);
  const project = collection?.projects.find((item) => item.slug === projectSlug);

  if (!collection || !project) return {};

  return {
    title: project.title,
    description: project.description ?? project.subtitle ?? collection.subtitleLines.join(" "),
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug, projectSlug } = await params;
  const site = await getSiteContent();
  const collection = site.pages.find((item) => item.slug === slug);
  const project = collection?.projects.find((item) => item.slug === projectSlug);

  if (!collection || !project) notFound();

  return <PortfolioProjectDetail collection={collection} project={project} site={site} />;
}
