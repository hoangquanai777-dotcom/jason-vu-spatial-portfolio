import type { Metadata } from "next";
import { PortfolioHero } from "./components/PortfolioHero";
import { homePage } from "./site-config";

export const metadata: Metadata = {
  title: "Jason Vu — Spatial Designer & Photographer",
  description:
    "Portfolio of spatial design, landscape planning and photography by Jason Vu.",
};

export default function Home() {
  return <PortfolioHero page={homePage} />;
}
