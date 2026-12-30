import Link from "next/link";
import { Sparkle } from "lucide-react";
import { ScanArt } from "./Art";

export default function Hero() {
  return (
    <section className="grid items-center gap-8 md:grid-cols-[370px_1fr] md:gap-5">
      <div>
        <span className="pill !text-[10px] uppercase tracking-[0.12em]">● AI-powered circular economy</span>
        <h1 className="mt-6 text-6xl font-bold leading-[1.02] tracking-[-0.055em] sm:text-[84px]">
          See it.<br />Revive it.<br /><span className="text-brand">Earn it</span>.
        </h1>
        <p className="mt-7 max-w-sm text-lg leading-relaxed text-muted">Scan something you no longer use. Find the best next step nearby, and earn points when your action is verified.</p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link href="/scan" className="btn btn-primary py-3">Scan an item</Link>
          <Link href="/listings" className="btn btn-outline py-3">Browse listings</Link>
        </div>
      </div>
      <div className="relative grid min-h-[360px] place-items-center overflow-hidden rounded-2xl border border-line bg-mint p-6 md:min-h-[472px]"
        style={{ backgroundImage: "linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px)", backgroundSize: "23px 23px" }}>
        <p className="absolute left-4 top-4 text-[11px] font-bold tracking-[0.12em]">01 / ITEM SCAN</p>
        <div className="absolute aspect-square w-[55%] min-w-64 rounded-full border border-dashed border-line bg-art opacity-30" style={{ background: "var(--art-side)" }} />
        <ScanArt className="relative w-full max-w-[390px]" />
        <span className="pill pill-amber absolute bottom-4 right-4 !text-sm"><Sparkle size={13} fill="currentColor" /> +50 points</span>
      </div>
    </section>
  );
}
