import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Depth from "@/components/Depth";
import "./globals.css";

export const metadata: Metadata = { title: "Plotora | Discover Land. Build Your Future.", description: "Verified plots and land projects." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=Manrope:wght@400;600&display=swap" /></head>
      <body className="font-body antialiased">
        <Header />
        <Depth />
        {children}
        <footer className="bg-charcoal py-8 text-center text-ivory">Plotora. Discover Land. Build Your Future.</footer>
      </body>
    </html>
  );
}
