import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { InstagramIcon } from "@/components/public/SocialIcons";
import { getSiteConfig } from "@/lib/queries";
import { PublicLayout } from "@/components/public/PublicLayout";
import { ContactForm } from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch for editorial assignments, exhibitions, and collaborations.",
};

export default async function ContactPage() {
  const config = await getSiteConfig();

  return (
    <PublicLayout config={config}>
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-10">
        <div className="mb-14 max-w-2xl space-y-3">
          <p className="text-xs uppercase tracking-[0.24em] text-[#686868]">
            Studio Inquiries
          </p>
          <h1 className="font-serif text-5xl font-light text-white sm:text-6xl">
            Contact
          </h1>
          <p className="text-sm leading-relaxed text-[#A0A0A0]">
            For editorial commissions, exhibition inquiries, or conversations
            about wildlife and visual storytelling.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm contactEmail={config.contact_email} />
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <div className="border border-[#292929] bg-[#121212] p-8 space-y-6">
              <h2 className="text-xs uppercase tracking-[0.22em] text-white">
                Direct Channels
              </h2>

              <div className="space-y-5 text-sm">
                {config.contact_email && (
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(config.contact_email)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 text-[#A0A0A0] transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-[#686868]" />
                    <span>{config.contact_email}</span>
                  </a>
                )}

                {config.instagram_url && (
                  <a
                    href={config.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 text-[#A0A0A0] transition-colors hover:text-white"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#686868]" />
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}
