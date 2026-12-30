"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Clock, Leaf, Sparkles, X } from "lucide-react";
import { Empty, Guard, Loading, PageHead, Status, useData } from "@/components/ui";
import { useApp } from "@/components/Providers";
import { ItemArt } from "@/components/Art";
import { day } from "@/lib/constants";

function Dashboard() {
  const { user } = useApp();
  const stats = useData("/api/dashboard");
  const items = useData("/api/products");
  const [open, setOpen] = useState(null);
  if (!stats.data || !items.data) return <Loading error={stats.error || items.error} />;
  const s = stats.data;
  const rejected = items.data.filter((p) => p.status === "Proof rejected").length;
  return (
    <>
      <PageHead eyebrow="02 / Your impact" title={`Good to see you, ${user.name.split(" ")[0]}.`} sub="Here’s what you’ve kept in circulation and the rewards you’ve earned." />
      {user.notifications && rejected > 0 && <p className="pill pill-danger mb-4">{rejected} claim needs attention. See your items below.</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        {[[Sparkles, "Verified points", s.points, "Available rewards balance", "/wallet"], [Leaf, "Items revived", s.revived, "Completed and verified"], [Clock, "Pending review", s.pending, "Points added after approval"]].map(([Icon, label, value, note, href]) => {
          const body = (<>
            <div className="flex items-center gap-2.5 text-[13px] font-semibold"><span className="icon-box"><Icon size={17} /></span>{label}</div>
            <p className="mt-3 text-4xl font-bold">{value}</p>
            <p className="mt-2 text-[13px] text-muted">{note}</p>
          </>);
          return href ? <Card key={label} href={href} className="hover:border-primary">{body}</Card> : <Card key={label}>{body}</Card>;
        })}
      </div>

      <div className="mt-4 grid items-start gap-4 md:grid-cols-[2.05fr_1fr]">
        <Card>
          <h2 className="h2">Recent activity</h2>
          {s.activity.length === 0 && <p className="mt-3 text-sm text-muted">No claims yet. Scan an item to get started.</p>}
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {s.activity.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3.5">
                <span className="icon-box">{c.status === "approved" ? <Check size={17} /> : c.status === "rejected" ? <X size={17} /> : <Clock size={17} />}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{c.product.name} {{ Repair: "repair", Donate: "donation", Resell: "resale", Recycle: "recycling" }[c.action]}</p>
                  <p className="text-xs text-muted">{day(c.createdAt)} · {c.status === "approved" ? `+${c.points} points` : c.status === "rejected" ? c.reason : "Proof submitted"}</p>
                </div>
                <Status claim value={c.status} />
              </li>
            ))}
          </ul>
        </Card>
        <Card mint>
          <p className="eyebrow">Next best step</p>
          <h2 className="mt-3 text-[22px] font-bold leading-snug tracking-tight">Give another item a second life.</h2>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">Start a new scan to get a recommendation and discover nearby partners.</p>
          <Link href="/scan" className="btn btn-primary mt-4">Scan an item</Link>
          <Link href="/settings" className="mt-4 flex items-center gap-1 text-[13px] font-semibold text-brand">Account settings <ArrowUpRight size={13} /></Link>
        </Card>
      </div>

      <h2 className="h2 mb-3 mt-10">Your items and history</h2>
      {items.data.length === 0 && <Empty href="/scan" cta="Scan an item">You have no items yet.</Empty>}
      <div className="space-y-3">
        {items.data.map((p) => (
          <Card key={p.id} className="!p-4">
            <button className="flex w-full cursor-pointer items-center gap-3 text-left" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
              {p.image ? <img src={p.image} alt="" className="size-12 rounded-lg object-cover" /> : <ItemArt kind={p.art} size={30} />}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-muted">{p.category} · {p.action} · {day(p.createdAt)}</span>
              </span>
              <Status value={p.status} />
              <ChevronDown size={16} className={open === p.id ? "rotate-180" : ""} />
            </button>
            {open === p.id && (
              <div className="mt-4 border-t border-line pt-4">
                <ol className="space-y-2 border-l-2 border-mint pl-4">
                  {p.events.map((e) => <li key={e.id} className="text-[13px]"><b>{day(e.date)}</b> · {e.type}{e.note && <span className="text-muted"> — {e.note}</span>}</li>)}
                </ol>
                {(p.status === "Assessed" || p.status === "Proof rejected") && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link className="btn btn-outline btn-sm" href={`/recommendation?product=${p.id}`}>Recommendation and map</Link>
                    <Link className="btn btn-primary btn-sm" href={`/submit-proof?product=${p.id}`}>Submit proof</Link>
                    {(p.action === "Resell" || p.action === "Donate") && <Link className="btn btn-outline btn-sm" href={`/listings/new?product=${p.id}`}>Create listing</Link>}
                  </div>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
export default () => <Guard><Dashboard /></Guard>;
