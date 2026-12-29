import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Depth from "@/components/Depth";
import "./globals.css";

export const metadata: Metadata = { title: "Jasvi Properties | Discover Land. Build Your Future.", description: "Verified plots and land projects." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=Manrope:wght@400;600&display=swap" /></head>
      <body className="font-body antialiased">
        <Header />
        <Depth />
        {children}
        <footer className="bg-charcoal px-5 py-8 text-center text-ivory">
          <p className="font-display text-xl">Jasvi Properties</p>
          <p className="mt-2 text-sm">Birma Bridge, near Arora Lodge &amp; Restaurant, Udhampur, Jammu and Kashmir 182101</p>
          <p className="mt-1 text-sm"><a className="underline" href="tel:+919622188001">+91 96221 88001</a></p>
        </footer>
      </body>
    </html>
  );
}
