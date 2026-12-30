"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { Guard, Loading, PageHead, Status, Tabs, useAction, useData } from "@/components/ui";
import { day } from "@/lib/constants";

function Moderation() {
  const { data, error, reload } = useData("/api/admin/activity");
  const [tab, setTab] = useState("listings");
  const [run, busy] = useAction();
  if (!data) return <Loading error={error} />;
  const set = (l, status) => run(async () => { await api("PUT", `/api/admin/listings/${l.id}`, { status }); await reload(); }, `Listing ${status === "active" ? "restored" : status}.`);
  return (
    <>
      <PageHead eyebrow="Admin / Oversight" title="Listings and transactions." sub="Hide or remove listings and inspect the points ledger." />
      <Tabs value={tab} onChange={setTab} tabs={[["listings", "Listings"], ["ledger", "Points ledger"]]} />
      {tab === "listings" ? (
        <div className="space-y-3">
          {data.listings.map((l) => (
            <Card key={l.id} className="flex flex-wrap items-center gap-3 !p-4">
              <div className="flex-1 text-sm"><Link href={`/listings/${l.id}`} className="font-bold">{l.title}</Link><p className="text-xs text-muted">{l.seller} · {l.type === "Donate" ? "Free" : `$${l.price}`} · {day(l.createdAt)}</p></div>
              <Status value={l.status} />
              {l.status === "active" && <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => set(l, "hidden")}>Hide</button>}
              {l.status === "hidden" && <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => set(l, "active")}>Restore</button>}
              {l.status !== "removed" && <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => confirm(`Remove “${l.title}”?`) && set(l, "removed")}>Remove</button>}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="text-xs text-muted"><th className="py-2">Date</th><th>User</th><th>Reason</th><th>Reference</th><th className="text-right">Points</th></tr></thead>
            <tbody>
              {data.transactions.map((t) => (
                <tr key={t.id} className="border-t border-line"><td className="py-3 pr-3">{day(t.date)}</td><td className="pr-3">{t.user}</td><td className="pr-3">{t.reason}</td><td className="pr-3 text-muted">{t.refId}</td><td className={`text-right font-bold ${t.delta > 0 ? "text-brand" : "text-danger"}`}>{t.delta > 0 ? "+" : ""}{t.delta}</td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
export default () => <Guard role="admin"><Moderation /></Guard>;
