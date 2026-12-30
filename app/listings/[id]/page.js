"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "@/components/Providers";
import { Field, Loading, PageHead, Photo, Status, useAction, useData } from "@/components/ui";
import { CITY } from "@/lib/constants";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useApp();
  const { data: l, error, reload } = useData(`/api/listings/${id}`);
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState("Hi, is this still available?");
  const [run, busy] = useAction();
  const back = <Link href="/listings" className="mb-6 inline-flex items-center gap-1 text-[13px] font-semibold text-brand"><ArrowLeft size={14} />Back to listings</Link>;
  if (!l) return <>{back}<Loading error={error} /></>;
  const send = (e) => {
    e.preventDefault();
    run(async () => { await api("POST", `/api/listings/${l.id}/requests`, { message }); await reload(); }, "Request sent to the seller.");
  };
  return (
    <>
      {back}
      <PageHead eyebrow="06 / Listing detail" title={l.title} sub={`Preloved ${l.category.toLowerCase()} in ${CITY.name}`} />
      <div className="grid items-start gap-5 md:grid-cols-[1.3fr_1fr]">
        <Card className="!p-4">
          <Photo src={l.image} art={l.art} className="h-[400px]" />
          <p className="mt-3 text-[11px] font-bold tracking-[0.1em] text-muted">01 / 01 · {l.image ? "ITEM PHOTO" : "ITEM ILLUSTRATION"}</p>
        </Card>
        <Card>
          <div className="flex flex-wrap gap-2"><span className="pill">{l.category}</span><span className="pill">{l.condition} condition</span>{l.status !== "active" && <Status value={l.status} />}</div>
          <p className="mt-4 text-4xl font-bold">{l.type === "Donate" ? "Free" : `$${l.price}`}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{l.description}</p>
          <div className="my-4 flex items-center gap-3 border-t border-line pt-4">
            <span className="icon-box"><MapPin size={17} /></span>
            <div className="text-[13px]"><b>{CITY.name} · {l.distance.toFixed(1)} mi away</b><p className="text-muted">Listed by {l.seller}</p></div>
          </div>
          {l.myRequest ? <p className="flex items-center justify-between gap-2 text-sm font-semibold">Your request <Status value={l.myRequest.status} /></p>
            : l.ownerId === user?.id ? <p className="text-sm text-muted">This is your listing. Manage requests under Listings → My listings.</p>
            : l.status !== "active" ? <p className="text-sm text-muted">This listing is not taking requests.</p>
            : !user ? <Link href={`/login?next=/listings/${l.id}`} className="btn btn-primary w-full py-3">Log in to contact seller</Link>
            : user.role === "admin" ? <p className="text-sm text-muted">Admins cannot send requests.</p>
            : writing ? (
              <form onSubmit={send} className="space-y-3">
                <Field label="Message to seller" area required maxLength={300} value={message} onChange={setMessage} />
                <button className="btn btn-primary w-full py-3" disabled={busy}>Send request</button>
              </form>
            ) : <button className="btn btn-primary w-full py-3" onClick={() => setWriting(true)}>Contact seller</button>}
          <p className="mt-3 text-xs text-muted">Arrange a pickup in a public place when possible.</p>
        </Card>
      </div>
    </>
  );
}
