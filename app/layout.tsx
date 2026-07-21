import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { SiteMotion } from "./components/SiteMotion";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto");
  const protocol = forwardedProtocol ?? (host.startsWith("localhost") ? "http" : "https");
  const baseUrl = new URL(`${protocol}://${host}`);
  const shareImage = new URL("/og.png", baseUrl).toString();

  return {
    metadataBase: baseUrl,
    title: {
      default: "Jason Vu — Portfolio",
      template: "%s — Jason Vu",
    },
    description:
      "Spatial design, landscape planning and photography portfolio.",
    applicationName: "Jason Vu Portfolio",
    openGraph: {
      title: "Jason Vu — Spatial Designer & Photographer",
      description:
        "Spatial design, landscape planning and photography portfolio.",
      type: "website",
      url: baseUrl,
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: "Jason Vu — spatial design, landscape planning and photography",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Jason Vu — Spatial Designer & Photographer",
      description:
        "Spatial design, landscape planning and photography portfolio.",
      images: [shareImage],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#b8b7ad",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteMotion />
        {children}
      </body>
    </html>
  );
}
