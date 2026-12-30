"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "@/components/Providers";
import { Empty, Loading, PageHead, Photo, Status, Tabs, useAction, useData } from "@/components/ui";
import { CITY, day } from "@/lib/constants";

const price = (l) => (l.type === "Donate" ? "Free" : `$${l.price}`);

function Browse() {
  const { data, error } = useData("/api/listings");
  const [term, setTerm] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("near");
  if (!data) return <Loading error={error} />;
  const shown = data
    .filter((l) => (cat === "All" || l.category === cat) && `${l.title} ${l.description}`.toLowerCase().includes(term.trim().toLowerCase()))
    .sort((a, b) => (sort === "near" ? a.distance - b.distance : b.createdAt.localeCompare(a.createdAt)));
  return (
    <>
      <div className="flex flex-wrap items-end gap-4">
        <label className="field w-full max-w-sm">Search listings
          <span className="relative block">
            <Search size={15} className="absolute left-4 top-1/2 mt-1 -translate-y-1/2 text-muted" />
            <input className="input !pl-10" placeholder="Try “chair” or “desk lamp”" value={term} onChange={(e) => setTerm(e.target.value)} />
          </span>
        </label>
        <div>
          <p className="eyebrow !text-muted">Categories</p>
          <div className="mt-2 mb-2 flex flex-wrap gap-1.5">
            {["All", ...new Set(["Furniture", "Home", "Sport", ...data.map((l) => l.category)])].map((c) => (
              <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)} className={`pill cursor-pointer ${c === cat ? "!bg-primary !text-on-primary" : ""}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="my-6 flex items-center justify-between">
        <p className="text-sm font-semibold">{shown.length} listing{shown.length === 1 ? "" : "s"} near {CITY.name}</p>
        <select aria-label="Sort" className="rounded-full border border-line bg-card px-3 py-2 text-xs font-semibold" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="near">Nearest first</option><option value="new">Newest first</option>
        </select>
      </div>
      {shown.length === 0 && <Empty>Nothing matches. Try another search or category.</Empty>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((l) => (
          <Card as="article" key={l.id} className="!p-4">
            <Photo src={l.image} art={l.art} className="h-56" />
            <span className="pill mt-3">{l.category}</span>
            <div className="mt-3 flex justify-between gap-3 text-lg font-bold"><h2 className="truncate">{l.title}</h2><span className="text-brand">{price(l)}</span></div>
            <p className="mt-2 text-[13px] text-muted">{l.condition} · {l.distance.toFixed(1)} mi away</p>
            <Link href={`/listings/${l.id}`} className="btn btn-outline mt-3 w-full">View listing</Link>
          </Card>
        ))}
      </div>
    </>
  );
}

function Mine({ tab }) {
  const { data, error, reload } = useData("/api/my-listings");
  const [run, busy] = useAction();
  if (!data) return <Loading error={error} />;
  const act = (fn, msg) => run(async () => { await fn(); await reload(); }, msg);
  if (tab === "sent")
    return data.sent.length === 0 ? <Empty>You have not requested anything yet.</Empty> : (
      <div className="space-y-3">{data.sent.map((r) => (
        <Card key={r.id} className="flex flex-wrap items-center gap-3">
          <div className="flex-1"><Link className="font-bold" href={`/listings/${r.listing.id}`}>{r.listing.title}</Link><p className="text-[13px] text-muted">{day(r.createdAt)} · “{r.message}”</p></div>
          <Status value={r.status} />
        </Card>))}
      </div>
    );
  return data.listings.length === 0 ? <Empty href="/listings/new" cta="Create listing">You have no listings yet.</Empty> : (
    <div className="space-y-3">{data.listings.map((l) => (
      <Card key={l.id}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1"><Link className="font-bold" href={`/listings/${l.id}`}>{l.title}</Link><p className="text-[13px] text-muted">{price(l)} · {day(l.createdAt)}</p></div>
          <Status value={l.status} />
          {["active", "reserved"].includes(l.status) && <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => act(() => api("PUT", `/api/listings/${l.id}`), "Listing closed.")}>Close</button>}
        </div>
        {data.received.filter((r) => r.listingId === l.id).map((r) => (
          <div key={r.id} className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-[13px]">
            <div className="flex-1"><b>{r.from.name}</b>: “{r.message}”{r.from.email && <p className="text-muted">Arrange pickup: {r.from.email}</p>}</div>
            {r.status === "pending" && l.status === "active" ? (<>
              <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => act(() => api("PUT", `/api/requests/${r.id}`, { accept: true }), "Request accepted. Listing reserved.")}>Accept</button>
              <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => act(() => api("PUT", `/api/requests/${r.id}`, { accept: false }), "Request declined.")}>Decline</button>
            </>) : <Status value={r.status} />}
          </div>
        ))}
      </Card>))}
    </div>
  );
}

export default function Listings() {
  const { user } = useApp();
  const [tab, setTab] = useState("browse");
  return (
    <>
      <PageHead eyebrow="05 / Local marketplace" title="Good things go around." sub="Find preloved items near you and keep useful materials in circulation." />
      {user?.role === "user" && (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Tabs value={tab} onChange={setTab} tabs={[["browse", "Browse"], ["mine", "My listings"], ["sent", "My requests"]]} />
          <Link href="/listings/new" className="btn btn-primary btn-sm"><Plus size={14} />Create listing</Link>
        </div>
      )}
      {tab === "browse" || !user ? <Browse /> : <Mine key={tab} tab={tab} />}
    </>
  );
}
