"use client";
import Card from "@/components/Card";
import { useState } from "react";
import { api } from "@/lib/api";
import { Empty, Guard, Loading, PageHead, Status, Tabs, useAction, useData } from "@/components/ui";
import { day } from "@/lib/constants";

function Decide({ url, onDone, label }) {
  const [reason, setReason] = useState("");
  const [run, busy] = useAction();
  const decide = (approve) => run(async () => { await api("POST", url, { approve, reason }); await onDone(); }, approve ? `${label} approved.` : `${label} rejected.`);
  return (
    <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
      <input aria-label="Reason" className="input !mt-0 !w-auto min-w-56 flex-1 !py-2" placeholder="Reason (required to reject)" value={reason} onChange={(e) => setReason(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => decide(true)}>Approve</button>
      <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => decide(false)}>Reject</button>
    </div>
  );
}

function Review() {
  const { data, error, reload } = useData("/api/admin/claims");
  const [tab, setTab] = useState("claims");
  const [filter, setFilter] = useState("pending");
  if (!data) return <Loading error={error} />;
  const count = (k) => data[k].filter((x) => x.status === "pending").length;
  const rows = data[tab].filter((x) => filter === "all" || x.status === filter);
  return (
    <>
      <PageHead eyebrow="Admin / Review" title="Claims and redemptions." sub="Approval credits points once. Rejection needs a reason." />
      <Tabs value={tab} onChange={setTab} tabs={[["claims", `Claims (${count("claims")})`], ["redemptions", `Redemptions (${count("redemptions")})`]]} />
      <Tabs value={filter} onChange={setFilter} tabs={[["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All"]]} />
      {rows.length === 0 && <Empty>Nothing here.</Empty>}
      <div className="space-y-3">
        {rows.map((c) => (
          <Card key={c.id}>
            <div className="flex flex-wrap items-start gap-4">
              {c.proof && <a href={c.proof} onClick={(e) => { e.preventDefault(); const w = window.open(); if (w) { const i = w.document.createElement("img"); i.src = c.proof; w.document.body.append(i); } }}><img src={c.proof} alt="Proof" className="size-24 rounded-lg object-cover" /></a>}
              <div className="flex-1 text-sm">
                <p className="font-bold">{tab === "claims" ? `${c.product.name} · ${c.action} · ${c.points} pts` : `${c.name} · ${c.cost} pts`}</p>
                <p className="text-muted">{c.user} · {day(c.createdAt)}{tab === "redemptions" && ` · balance ${c.balance} pts`}</p>
                {c.note && <p className="mt-1">“{c.note}”</p>}
                {tab === "claims" && !c.proof && <p className="mt-1 text-xs text-muted">Seed record without an image.</p>}
                {c.reason && <p className="mt-1 text-danger">Reason: {c.reason}</p>}
              </div>
              <Status claim={tab === "claims"} value={c.status} />
            </div>
            {c.status === "pending" && <Decide url={`/api/admin/${tab}/${c.id}`} onDone={reload} label={tab === "claims" ? "Claim" : "Redemption"} />}
          </Card>
        ))}
      </div>
    </>
  );
}
export default () => <Guard role="admin"><Review /></Guard>;
