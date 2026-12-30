"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { useApp } from "./Providers";
import Logo from "./Logo";

const NAV = {
  guest: [["/", "Home"], ["/listings", "Listings"], ["/about", "About"]],
  user: [["/dashboard", "Dashboard"], ["/scan", "Scan"], ["/recommendation", "Map"], ["/listings", "Listings"], ["/submit-proof", "Submit proof"], ["/wallet", "Wallet"], ["/settings", "Settings"]],
  admin: [["/admin/claims", "Review"], ["/admin/services", "Services & rewards"], ["/admin/moderation", "Moderation"], ["/listings", "Listings"], ["/settings", "Settings"]],
};

export default function Navbar() {
  const { user, theme, setTheme } = useApp();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const links = NAV[user?.role || "guest"].map(([href, label]) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
      className={`rounded-full px-3 py-2 text-sm font-semibold ${path === href ? "bg-mint text-brand" : "text-muted hover:text-ink"}`}>
      {label}
    </Link>
  ));
  return (
    <header className="sticky top-0 z-[1100] border-b border-line bg-card">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center gap-3 px-6">
        <Logo />
        <nav className="ml-4 hidden flex-1 gap-1 lg:flex">{links}</nav>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn btn-outline !p-2.5" aria-label="Toggle dark mode" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user && <Link href="/settings" className="btn btn-outline !p-2.5" aria-label="Profile"><UserRound size={16} /></Link>}
          {!user && <Link href="/login" className="btn btn-primary"><UserRound size={16} />Log in</Link>}
          <button className="btn btn-outline !p-2.5 lg:!hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      {open && <nav className="flex flex-col gap-1 border-t border-line p-4 lg:hidden">{links}</nav>}
    </header>
  );
}
