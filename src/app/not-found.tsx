import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found. Browse available plots and land projects in Udhampur.",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="container-edit py-20">
      <h1 className="type-page-title font-display">Page not found</h1>
      <p className="mt-3">The page you are looking for may have moved or is no longer available.</p>
      <div className="mt-6 flex gap-4">
        <Link href="/" className="underline">Return home</Link>
        <Link href="/plots" className="underline">Explore plots</Link>
      </div>
    </main>
  );
}
