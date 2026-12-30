import Link from "next/link";
import { Globe, Mail, MessageCircle } from "lucide-react";
import Logo from "./Logo";

// Placeholder social links.
const SOCIAL = [["Website", Globe], ["Email", Mail], ["Community", MessageCircle]];

export default function Footer() {
  return (
    <footer className="mt-6 bg-card">
      <div className="mx-auto flex max-w-[1052px] flex-wrap items-center justify-between gap-4 px-6 py-6">
        <Logo />
        <span className="text-[13px] text-muted">See it. Revive it. Earn it.</span>
        <div className="flex gap-5 text-[13px] font-semibold"><Link href="/listings">Listings</Link><Link href="/settings">Settings</Link><Link href="/about">About</Link></div>
        <div className="flex gap-3 text-muted">
          {SOCIAL.map(([label, Icon]) => <a key={label} href="#" aria-label={label} className="hover:text-brand"><Icon size={18} /></a>)}
        </div>
        <span className="text-xs text-muted">© 2026 ReVanta</span>
      </div>
    </footer>
  );
}
