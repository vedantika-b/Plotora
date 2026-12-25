import type { Metadata } from "next";
import Link from "next/link";
import { Announcement } from "@/components/Settings";
import "./globals.css";

export const metadata: Metadata = { title: "Plotora | Discover Land. Build Your Future.", description: "Verified plots and land projects." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=Manrope:wght@400;600&display=swap" /></head>
      <body className="font-body antialiased">
        <header className="bg-olive text-ivory">
          <nav className="container-edit flex flex-wrap items-center gap-5 py-4">
            <Link href="/" className="mr-auto font-display text-2xl tracking-[0.2em]">PLOT<span className="text-terracotta">ORA</span></Link>
            <Link href="/">Home</Link><Link href="/plots">Explore Plots</Link><Link href="/projects">Projects</Link><Link href="/about">About Us</Link><Link href="/contact">Contact</Link><Link href="/login">Login / Sign Up</Link>
          </nav>
        </header>
        <Announcement />
        {children}
        <footer className="bg-charcoal py-8 text-center text-ivory">Plotora. Discover Land. Build Your Future.</footer>
      </body>
    </html>
  );
}
