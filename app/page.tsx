import type { Metadata } from "next";
import { PortfolioHero } from "./components/PortfolioHero";
import { getSiteContent } from "../lib/cms-storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jason Vu — Spatial Designer & Photographer",
  description:
    "Portfolio of spatial design, landscape planning and photography by Jason Vu.",
};

export default async function Home() {
  const site = await getSiteContent();
  return <PortfolioHero page={site.home} site={site} />;
}
