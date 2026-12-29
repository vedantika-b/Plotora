"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [["/", "Home"], ["/plots", "Explore Plots"], ["/projects", "Projects"], ["/map", "Plot Map"], ["/about", "About Us"], ["/contact", "Contact"], ["/login", "Login / Sign Up"]];

export default function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const clear = path === "/" && !scrolled;
  return (
    <header className={`top-0 z-20 w-full text-ivory transition duration-300 ${path === "/" ? "fixed" : "sticky"} ${clear ? "bg-transparent" : "bg-olive/95 shadow-lg backdrop-blur"}`}>
      <div aria-hidden className="progress h-0.5 bg-terracotta" />
      <nav className="container-edit flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
        <Link href="/" className="mr-auto font-display text-xl tracking-[0.12em]">JASVI <span className="text-terracotta">PROPERTIES</span></Link>
        {LINKS.map(([href, label]) => <Link key={href} href={href} className={`border-b-2 text-sm transition hover:text-terracotta ${path === href ? "border-terracotta" : "border-transparent"}`}>{label}</Link>)}
      </nav>
    </header>
  );
}
