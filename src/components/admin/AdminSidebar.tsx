"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Camera,
  Compass,
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Tags,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const SIDEBAR_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/photographs", label: "Photographs", icon: Camera },
  { href: "/admin/videos", label: "Videos", icon: Film },
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/collections", label: "Collections", icon: FolderKanban },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/current-work", label: "Current Work", icon: Compass },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
];

export function AdminSidebar({ adminEmail }: { adminEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#121212] border-r border-[#292929] p-6">
      <div className="space-y-8">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="font-serif text-xl tracking-[0.22em] text-white uppercase"
          >
            SRI HARI
          </Link>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#686868]">
            Studio Admin
          </p>
        </div>

        <nav className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "bg-white text-[#080808] font-medium"
                    : "text-[#A0A0A0] hover:bg-[#181818] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4 border-t border-[#292929] pt-6">
        <p className="truncate text-xs text-[#686868]" title={adminEmail}>
          {adminEmail}
        </p>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#A0A0A0] hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>View Public Site</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 border border-[#292929] bg-[#181818] px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#A0A0A0] transition-colors hover:border-white hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-[#292929] bg-[#121212] px-5 py-4 lg:hidden">
        <span className="font-serif text-lg tracking-[0.2em] text-white uppercase">
          SRI HARI
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="p-1.5 text-white"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 h-full">{navContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>
    </>
  );
}
