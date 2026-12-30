import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Link from "next/link";
import Header from "@/components/Header";
import { DEFAULT_DESCRIPTION, jsonLd, localBusinessJsonLd, SITE_IS_INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const displayFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-playfair",
});
const bodyFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: "Real Estate Udhampur | Residential Plots & Land for Sale",
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: ["Real Estate Udhampur", "Plots for Sale in Udhampur", "Residential Plots in Udhampur", "Land for Sale in Udhampur", "Jasvi Properties"],
  applicationName: SITE_NAME,
  ...(SITE_IS_INDEXABLE ? { alternates: { canonical: "/" } } : {}),
  openGraph: {
    title: "Real Estate Udhampur | Residential Plots & Land for Sale",
    description: DEFAULT_DESCRIPTION,
    ...(SITE_IS_INDEXABLE ? { url: "/" } : {}),
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
    images: [{ url: "/site-video-poster.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Real Estate Udhampur | Residential Plots & Land for Sale",
    description: DEFAULT_DESCRIPTION,
    images: ["/site-video-poster.jpg"],
  },
  robots: {
    index: SITE_IS_INDEXABLE,
    follow: true,
    googleBot: {
      index: SITE_IS_INDEXABLE,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body className="font-body antialiased">
        <Header />
        {children}
        {SITE_IS_INDEXABLE && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLd(localBusinessJsonLd) }}
          />
        )}
        <footer className="border-t border-terracotta/30 bg-charcoal text-ivory">
          <div className="container-edit grid gap-8 py-12 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-3">
            <div>
              <p className="font-display text-2xl">Jasvi Properties</p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/70">Explore residential plots and land projects in Udhampur, Jammu and Kashmir.</p>
            </div>
            <address className="not-italic">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Visit or call</p>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80">Birma Bridge, near Arora Lodge &amp; Restaurant, Udhampur, Jammu and Kashmir 182101</p>
              <a className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4" href="tel:+919622188001">+91 96221 88001</a>
            </address>
            <nav aria-label="Footer" className="grid content-start gap-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Explore</p>
              <Link className="inline-flex min-h-10 items-center text-sm text-ivory/80 transition hover:text-ivory" href="/plots">Available plots</Link>
              <Link className="inline-flex min-h-10 items-center text-sm text-ivory/80 transition hover:text-ivory" href="/projects">Land projects</Link>
              <Link className="inline-flex min-h-10 items-center text-sm text-ivory/80 transition hover:text-ivory" href="/map">Plot map</Link>
              <Link className="inline-flex min-h-10 items-center text-sm text-ivory/80 transition hover:text-ivory" href="/contact">Contact Jasvi Properties</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
