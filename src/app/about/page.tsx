import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

const STEPS = [["1", "Submit", "A seller or agent adds a plot or project."], ["2", "Review", "An admin checks the listing and its documents."], ["3", "Publish", "Only approved listings become public."], ["4", "Enquire", "Buyers message the lister on WhatsApp."]];

export const metadata = pageMetadata(
  "/about",
  "About Jasvi Properties in Udhampur",
  "Learn how Jasvi Properties connects plot buyers with sellers and agents in Udhampur through reviewed land and property listings.",
  "/site-video-poster.jpg",
  ["Jasvi Properties Udhampur", "property dealers in Udhampur", "buy plot in Udhampur"],
);

export default function About() {
  return (
    <main>
      <section className="bg-olive py-16 text-ivory sm:py-24">
        <div className="container-edit rise grid gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">A more considered way to find land</p>
            <h1 className="type-page-title max-w-xl font-display">About Jasvi Properties</h1>
          </div>
          <p className="max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg">A marketplace for plots and land projects, connecting buyers with sellers and real estate agents in Udhampur, Jammu and Kashmir.</p>
        </div>
      </section>
      <div className="section-space bg-ivory">
        <div className="container-edit">
          <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-olive">The Jasvi standard</p><h2 className="type-section-title font-display">How it works</h2></div>
            <span className="editorial-rule hidden w-40 sm:block" />
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, title, text]) => (
              <li key={n} className="lift rounded-3xl border border-warmBorder bg-white p-6 shadow-sm sm:p-7">
                <span className="font-display text-4xl text-terracotta">{n.padStart(2, "0")}</span>
                <div className="my-4 h-px bg-warmBorder" />
                <h3 className="type-card-title font-display text-olive">{title}</h3><p className="mt-2 text-sm leading-relaxed text-softGray">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl border-l-2 border-terracotta bg-white px-5 py-4 text-sm leading-relaxed text-softGray sm:px-6">Before paying for any plot, verify the title, approvals and boundaries independently.</p>
          <Link href="/plots" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-olive px-7 font-semibold text-ivory transition hover:-translate-y-0.5 hover:bg-forestDark">Explore plots</Link>
        </div>
      </div>
    </main>
  );
}
