import type { Metadata } from "next";

export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
);

export const SITE_IS_INDEXABLE =
  process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true"
  && Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim())
  && SITE_URL.protocol === "https:"
  && process.env.VERCEL_ENV !== "preview"
  && !SITE_URL.hostname.endsWith(".example")
  && !["localhost", "127.0.0.1"].includes(SITE_URL.hostname);

export const SITE_NAME = "Jasvi Properties";
export const DEFAULT_DESCRIPTION =
  "Explore residential plots and land for sale in Udhampur, Jammu & Kashmir. Discover available properties, explore locations and contact us for genuine property enquiries.";

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  image: string | null = "/site-video-poster.jpg",
  keywords: string[] = ["real estate Udhampur", "plots for sale in Udhampur", "Jasvi Properties"],
): Metadata {
  return {
    title,
    description,
    keywords,
    ...(SITE_IS_INDEXABLE ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title,
      description,
      ...(SITE_IS_INDEXABLE ? { url: path } : {}),
      siteName: SITE_NAME,
      type: "website",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function jsonLd(value: object): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL.origin}/#organization`,
      name: SITE_NAME,
      url: SITE_URL.origin,
      telephone: "+919622188001",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Birma Bridge, near Arora Lodge & Restaurant",
        addressLocality: "Udhampur",
        addressRegion: "Jammu and Kashmir",
        postalCode: "182101",
        addressCountry: "IN",
      },
    },
    {
      "@type": "RealEstateAgent",
      "@id": `${SITE_URL.origin}/#real-estate-agent`,
      name: SITE_NAME,
      url: SITE_URL.origin,
      telephone: "+919622188001",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Birma Bridge, near Arora Lodge & Restaurant",
        addressLocality: "Udhampur",
        addressRegion: "Jammu and Kashmir",
        postalCode: "182101",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "City",
        name: "Udhampur",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL.origin}/#website`,
      name: SITE_NAME,
      url: SITE_URL.origin,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL.origin}/#organization` },
    },
  ],
};
