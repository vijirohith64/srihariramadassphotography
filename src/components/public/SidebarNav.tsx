"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Shuffle, X } from "lucide-react";
import type { Article, Category, Collection, SiteConfig } from "@/types/database";

const PRIMARY_LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/films", label: "Films" },
  { href: "/current-work", label: "Current Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SidebarNav({
  config,
  collections,
  articles,
  categories,
}: {
  config: SiteConfig;
  collections: Collection[];
  articles: Article[];
  categories: Category[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);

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

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between overflow-y-auto px-8 py-9">
      <div className="space-y-10">
        {/* Photographer Signature */}
        <Link href="/" className="block group">
          <span className="block font-serif text-[26px] italic font-light leading-none tracking-wide text-white transition-opacity group-hover:opacity-80">
            {config.photographer_name}
          </span>
          <span className="mt-1.5 block text-[9px] font-medium uppercase tracking-[0.34em] text-[#686868]">
            {config.logo_text}
          </span>
        </Link>

        {/* MY COLLECTIONS */}
        <div className="space-y-3">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#686868]">
            My Collections
          </h2>
          <ul className="space-y-2 text-[13px] leading-snug">
            {collections.length > 0
              ? collections.map((col) => {
                  const href = `/collections/${col.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={col.id}>
                      <Link
                        href={href}
                        className={`block transition-colors ${
                          active
                            ? "font-medium text-white"
                            : "text-[#A0A0A0] hover:text-white"
                        }`}
                      >
                        {col.title}
                      </Link>
                    </li>
                  );
                })
              : categories.length > 0
              ? categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/gallery?category=${cat.slug}`}
                      className="block text-[#A0A0A0] transition-colors hover:text-white"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))
              : (
                  <li className="text-xs text-[#686868]">No collections yet</li>
                )}
          </ul>
        </div>

        {/* ARTICLES */}
        <div className="space-y-3">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#686868]">
            Articles
          </h2>
          <ul className="space-y-2 text-[13px] leading-snug">
            {articles.length > 0 ? (
              articles.map((article) => {
                const href = `/stories/${article.slug}`;
                const active = pathname === href;
                return (
                  <li key={article.id}>
                    <Link
                      href={href}
                      className={`block transition-colors ${
                        active
                          ? "font-medium text-white"
                          : "text-[#A0A0A0] hover:text-white"
                      }`}
                    >
                      {article.title}
                    </Link>
                  </li>
                );
              })
            ) : (
              <li>
                <Link
                  href="/stories"
                  className="block text-xs text-[#686868] transition-colors hover:text-white"
                >
                  No articles published yet
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Bottom Studio Navigation */}
      <div className="space-y-4 pt-10">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] uppercase tracking-[0.16em]">
          {PRIMARY_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`transition-colors ${
                    active ? "text-white" : "text-[#686868] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={handleRandomPhoto}
          disabled={randomLoading}
          className="flex w-full items-center justify-center gap-2 border border-[#292929] bg-[#141414] px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#A0A0A0] transition-colors hover:border-white hover:text-white disabled:opacity-50"
        >
          <Shuffle className="h-3 w-3" />
          <span>Random Plate</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Curatorial Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#222222] bg-[#121212] lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile / Tablet Minimal Header */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between border-b border-[#222222] bg-[#121212]/95 px-5 py-4 backdrop-blur-md lg:hidden">
        <Link
          href="/"
          className="font-serif text-xl italic tracking-wide text-white"
        >
          {config.photographer_name}
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRandomPhoto}
            disabled={randomLoading}
            aria-label="Random photograph"
            className="p-2 text-[#A0A0A0] hover:text-white"
          >
            <Shuffle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            className="p-2 text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex lg:hidden"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-72 border-r border-[#222222] bg-[#121212]"
            >
              {sidebarBody}
            </motion.div>
            <div
              className="flex-1 bg-black/75 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
