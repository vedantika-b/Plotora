"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const LINKS = [["/", "Home"], ["/plots", "Explore plots"], ["/projects", "Projects"], ["/map", "Plot map"], ["/about", "About"], ["/contact", "Contact"], ["/login", "Log in"]];

export default function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const clear = path === "/" && !scrolled && !open;
  const linkClass = (href: string) =>
    `rounded-full px-3.5 py-2.5 text-sm font-medium tracking-wide transition-colors duration-200 hover:bg-white/10 hover:text-terracotta ${
      path === href || (href !== "/" && path.startsWith(`${href}/`))
        ? "bg-white/5 text-terracotta"
        : "text-ivory/90"
    }`;

  return (
    <header className={`${path === "/" ? "fixed" : "sticky"} top-0 z-30 w-full text-ivory transition-[background-color,box-shadow,backdrop-filter] duration-300 ${clear ? "bg-transparent" : "bg-olive/95 shadow-lg backdrop-blur-xl"}`}>
      <div aria-hidden className="progress h-0.5 bg-terracotta" />
      <div className="container-edit">
        <nav aria-label="Primary" className="flex min-h-[4.5rem] items-center gap-3 sm:min-h-[4.75rem]">
          <Link href="/" className="mr-auto whitespace-nowrap font-display text-base font-semibold tracking-[0.1em] sm:text-xl">
            JASVI <span className="text-terracotta">PROPERTIES</span>
          </Link>
          <div className="hidden items-center gap-1 xl:flex">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={linkClass(href)}>
                {label}
              </Link>
            ))}
          </div>
          <Link href="/contact" className="hidden min-h-11 items-center rounded-full bg-terracotta px-5 text-sm font-semibold text-charcoal shadow-sm transition hover:-translate-y-0.5 hover:bg-ivory hover:shadow-lg xl:inline-flex">
            Enquire
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/30 text-ivory transition hover:bg-white/10 xl:hidden"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </nav>
      </div>
      <div
        id="mobile-navigation"
        className={`${open ? "grid" : "hidden"} absolute inset-x-0 top-full gap-1 border-t border-ivory/10 bg-olive px-5 pb-5 pt-3 shadow-xl xl:hidden`}
      >
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-xl px-4 text-base text-ivory transition hover:bg-white/10">
            {label}
          </Link>
        ))}
        <Link href="/contact" onClick={() => setOpen(false)} className="mt-2 flex min-h-12 items-center justify-center rounded-full bg-terracotta px-5 font-semibold text-charcoal">
          Enquire with Jasvi Properties
        </Link>
      </div>
    </header>
  );
}
