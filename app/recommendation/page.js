"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { LocateFixed, MapPin, Shield } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "@/components/Providers";
import { Loading, PageHead, Select, useAction, useData } from "@/components/ui";
import MapView from "@/components/MapView";
import { ACTIONS, CATEGORIES, CITY, POINTS, miles } from "@/lib/constants";

const directions = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
const PARTNERS = { Repair: "Nearby repair partners", Donate: "Nearby donation points", Recycle: "Nearby recycling points", Resell: "Nearby listings" };

function Map({ action, category }) {
  const { notify } = useApp();
  const services = useData("/api/services");
  const listings = useData("/api/listings");
  const [cat, setCat] = useState(category || "All");
  const [me, setMe] = useState(CITY);
  const [city, setCity] = useState(CITY.name);
  const [focus, setFocus] = useState(null);

  const pins = useMemo(() => {
    const source = action === "Resell"
      ? (listings.data || []).filter((l) => l.shareLocation && l.type === "Resell").map((l) => ({ ...l, name: l.title, detail: `Approximate area · $${l.price}`, href: `/listings/${l.id}` }))
      : (services.data || []).filter((s) => s.action === action).map((s) => ({ ...s, detail: [s.hours, s.address, s.contact].filter(Boolean).join(" · "), accepts: s.categories }));
    return source
      .filter((p) => cat === "All" || (p.accepts ? p.accepts.includes(cat) : p.category === cat))
      .map((p) => ({ ...p, directions: directions(p), distance: miles(me, p) }))
      .sort((a, b) => a.distance - b.distance);
  }, [action, cat, me, services.data, listings.data]);

  const locate = () => navigator.geolocation?.getCurrentPosition(
    (g) => { setMe({ lat: g.coords.latitude, lng: g.coords.longitude }); setCity("Your location"); },
    () => notify("Location was not shared. Showing the pilot city.", true),
  );
  const searchCity = (e) => {
    e.preventDefault();
    if (/portland/i.test(city)) { setMe({ ...CITY }); setCity(CITY.name); }
    else notify(`The pilot only covers ${CITY.name} for now.`, true);
  };

  return (
    <Card>
      <h2 className="flex items-center gap-2 text-lg font-bold"><MapPin size={18} className="text-brand" />{PARTNERS[action]}</h2>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <form onSubmit={searchCity} className="flex min-w-0 flex-1 basis-56 items-end gap-2">
          <label className="field min-w-0 flex-1">City<input className="input !py-2" value={city} onChange={(e) => setCity(e.target.value)} /></label>
          <button className="btn btn-outline">Go</button>
        </form>
        <button className="btn btn-outline" onClick={locate}><LocateFixed size={14} />Use my location</button>
        <div className="w-40 [&_.input]:!py-2"><Select label="Category" value={cat} onChange={setCat} options={["All", ...CATEGORIES]} /></div>
      </div>
      <MapView center={me} pins={pins} focus={focus} className="mt-4 h-72" />
      <p className="mt-2 text-xs text-muted">Sample directory · {CITY.name}</p>
      <ul className="mt-3 divide-y divide-line border-t border-line">
        {pins.length === 0 && <li className="py-4 text-sm text-muted">No places match this filter.</li>}
        {pins.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-3">
            <button className="icon-box cursor-pointer" aria-label={`Show ${p.name} on map`} onClick={() => setFocus({ id: p.id, at: Date.now() })}><MapPin size={17} /></button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted">{p.detail}</p>
              <p className="mt-0.5 flex gap-3 text-xs font-semibold text-brand">
                <a href={p.directions} target="_blank" rel="noreferrer">Get directions</a>
                {p.href && <Link href={p.href}>View listing</Link>}
              </p>
            </div>
            <span className="pill">{p.distance.toFixed(1)} mi</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function Recommendation() {
  const { user } = useApp();
  const q = useSearchParams();
  const id = q.get("product");
  const asked = ACTIONS.includes(q.get("action")) ? q.get("action") : null;
  // Signed-in users see their chosen (or latest) item; visitors can browse the map by action.
  if (user?.role === "user" && (id || !asked)) return <ForItem id={id} />;
  return <Browse key={asked} start={asked || "Repair"} />;
}

function Browse({ start }) {
  const [action, setAction] = useState(start);
  return (
    <>
      <PageHead eyebrow="04 / Service map" title={`Find a place to ${action.toLowerCase()}.`} sub="Pick an action to filter the map. Scan an item to get a personal recommendation." />
      <div className="mb-4 flex flex-wrap gap-2">
        {ACTIONS.map((a) => <button key={a} aria-pressed={a === action} className={`btn btn-sm ${a === action ? "btn-primary" : "btn-outline"}`} onClick={() => setAction(a)}>{a}</button>)}
        <Link href="/scan" className="btn btn-sm btn-outline">Scan an item</Link>
      </div>
      <Map key={action} action={action} />
    </>
  );
}

function ForItem({ id }) {
  const items = useData("/api/products");
  const [run, busy] = useAction();
  if (!items.data) return <Loading error={items.error} />;
  const p = id ? items.data.find((x) => x.id === id) : items.data.find((x) => x.status === "Assessed") || items.data[0];
  if (!p) return <Browse start="Repair" />;
  const locked = p.claim && p.claim.status !== "rejected";
  const choose = (action) => run(async () => { await api("PUT", `/api/products/${p.id}`, { action }); await items.reload(); });
  const headline = p.action === "Resell" ? "Resell" : p.action;
  return (
    <>
      <PageHead eyebrow="04 / Your recommendation" title={`${headline} your ${p.name.toLowerCase()}.`} sub={p.reason} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[390px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card mint>
            <div className="flex gap-2"><span className="pill !bg-primary !text-on-primary">{p.action} </span><span className="pill pill-amber">+{POINTS[p.action]} pts</span></div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight">
              {{ Repair: p.damage ? `Fix: ${p.damage.toLowerCase()}` : "Get it repaired", Donate: "Pass it on", Resell: "Find a buyer", Recycle: "Drop it off" }[p.action]}
            </h2>
            <p className="mt-2 text-[13px] text-muted">You’ll earn {POINTS[p.action]} points once an admin verifies the action.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-brand">
              Other options:
              {ACTIONS.filter((a) => a !== p.action).map((a) => <button key={a} disabled={busy || locked} className="cursor-pointer underline-offset-2 hover:underline disabled:opacity-50" onClick={() => choose(a)}>{a}</button>)}
            </div>
            {(p.action === "Resell" || p.action === "Donate") && !locked && <Link href={`/listings/new?product=${p.id}`} className="btn btn-primary mt-4">Create listing</Link>}
          </Card>
          <Card>
            <span className="icon-box"><Shield size={17} /></span>
            <h2 className="mt-4 text-lg font-bold">Get it verified</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{locked ? (p.claim.status === "approved" ? "This action is verified and points have been added." : "Your proof is waiting for admin review.") : "Afterwards, submit a receipt or an after photo for admin review. Points are added only after approval."}</p>
            {!locked && <Link href={`/submit-proof?product=${p.id}`} className="btn btn-outline mt-4">Submit proof</Link>}
          </Card>
        </div>
        <Map key={p.id + p.action} action={p.action} category={p.action === "Resell" ? "All" : p.category} />
      </div>
    </>
  );
}
