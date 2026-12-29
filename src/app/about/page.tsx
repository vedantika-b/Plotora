import Link from "next/link";

const STEPS = [["1", "Submit", "A seller or agent adds a plot or project."], ["2", "Review", "An admin checks the listing and its documents."], ["3", "Publish", "Only approved listings become public."], ["4", "Enquire", "Buyers message the lister on WhatsApp."]];

export default function About() {
  return (
    <main>
      <section className="bg-olive py-14 text-ivory">
        <div className="container-edit rise">
          <h1 className="font-display text-4xl md:text-5xl">About Jasvi Properties</h1>
          <p className="mt-3 max-w-2xl text-ivory/80">A marketplace for plots and land projects, connecting buyers with sellers and real estate agents.</p>
        </div>
      </section>
      <div className="container-edit py-12">
        <h2 className="mb-6 font-display text-3xl">How it works</h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, title, text]) => (
            <li key={n} className="lift rounded-3xl bg-white p-6 shadow-sm">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-terracotta font-display text-lg">{n}</span>
              <h3 className="mt-4 font-display text-2xl text-olive">{title}</h3><p className="mt-1">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 rounded-3xl bg-sand/50 p-6">Before paying for any plot, verify the title, approvals and boundaries independently.</p>
        <Link href="/plots" className="mt-8 inline-block rounded-full bg-olive px-7 py-3 text-ivory">Explore Plots</Link>
      </div>
    </main>
  );
}
