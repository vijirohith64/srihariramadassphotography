import Link from "next/link";
import { Mail } from "lucide-react";
import { InstagramIcon } from "@/components/public/SocialIcons";
import type { SiteConfig } from "@/types/database";

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="border-t border-[#292929] bg-[#080808] text-[#A0A0A0]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="font-serif text-2xl tracking-[0.22em] text-white uppercase"
            >
              {config.logo_text}
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#A0A0A0]">
              {config.homepage_intro}
            </p>
            <p className="text-xs uppercase tracking-[0.18em] text-[#686868]">
              {config.photographer_name}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 text-sm">
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/stories" className="hover:text-white transition-colors">
                  Stories
                </Link>
              </li>
              <li>
                <Link href="/films" className="hover:text-white transition-colors">
                  Films
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-white transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link href="/current-work" className="hover:text-white transition-colors">
                  Current Work
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.2em] text-white">
              Connect
            </h3>
            <div className="flex items-center gap-4">
              {config.instagram_url && (
                <a
                  href={config.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center border border-[#292929] bg-[#121212] text-[#A0A0A0] transition-colors hover:border-white hover:text-white"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
              {config.contact_email && (
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(config.contact_email)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Gmail"
                  className="flex h-10 w-10 items-center justify-center border border-[#292929] bg-[#121212] text-[#A0A0A0] transition-colors hover:border-white hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                </a>
              )}
            </div>
            {config.contact_email && (
              <p className="text-xs text-[#686868]">{config.contact_email}</p>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#292929] pt-8 text-xs text-[#686868] sm:flex-row sm:items-center">
          <p>{config.footer_text}</p>
          <a
            href="https://www.instagram.com/rohith_exe/"
            target="_blank"
            rel="noopener noreferrer"
            className="tracking-wider uppercase transition-colors hover:text-white"
          >
            Developed by Rohith
          </a>
        </div>
      </div>
    </footer>
  );
}
