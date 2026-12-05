"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shuffle, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/stories", label: "Stories" },
  { href: "/films", label: "Films" },
  { href: "/collections", label: "Collections" },
  { href: "/current-work", label: "Current Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar({ logoText = "MONOCHROME" }: { logoText?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleRandomPhoto() {
    if (randomLoading) return;
    setRandomLoading(true);
    try {
      const res = await fetch("/api/photographs/random");
      if (res.ok) {
        const data = await res.json();
        if (data?.slug) {
          router.push(`/gallery/${data.slug}`);
          return;
        }
      }
      router.push("/gallery");
    } catch {
      router.push("/gallery");
    } finally {
      setRandomLoading(false);
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-[#080808]/90 backdrop-blur-md border-b border-[#292929]"
            : "bg-gradient-to-b from-[#080808]/85 via-[#080808]/40 to-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link
            href="/"
            className="font-serif text-xl tracking-[0.22em] text-white uppercase transition-opacity hover:opacity-80"
          >
            {logoText}
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-[#A0A0A0] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleRandomPhoto}
              disabled={randomLoading}
              title="Random Photograph"
              aria-label="Open random photograph"
              className="flex items-center gap-1.5 border border-[#292929] bg-[#121212]/80 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#A0A0A0] transition-colors hover:border-white hover:text-white disabled:opacity-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Random</span>
            </button>
          </nav>

          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={handleRandomPhoto}
              disabled={randomLoading}
              aria-label="Open random photograph"
              className="p-2 text-[#A0A0A0] hover:text-white"
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="p-2 text-white"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-30 flex flex-col justify-center bg-[#080808]/98 px-8 pt-20 backdrop-blur-lg md:hidden"
          >
            <nav className="flex flex-col gap-6">
              {NAV_LINKS.map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`font-serif text-3xl tracking-wide transition-colors ${
                      isActive ? "text-white" : "text-[#A0A0A0] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
