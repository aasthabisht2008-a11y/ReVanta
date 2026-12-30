"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { Empty, Field, FilePick, Guard, Loading, PageHead, Select, useAction, useData } from "@/components/ui";
import { ACTIONS, POINTS } from "@/lib/constants";

function Form({ items, start }) {
  const router = useRouter();
  const [id, setId] = useState(start.id);
  const [action, setAction] = useState(start.action);
  const [note, setNote] = useState("");
  const [proof, setProof] = useState(null);
  const [run, busy] = useAction();
  const submit = (e) => {
    e.preventDefault();
    run(async () => { await api("POST", "/api/claims", { productId: id, action, note, proof }); router.push("/dashboard"); }, "Proof submitted for review.");
  };
  return (
    <form onSubmit={submit} className="grid items-start gap-5 md:grid-cols-[1.6fr_1fr]">
      <Card className="space-y-4">
        <Select label="Item" value={id} onChange={(v) => { setId(v); setAction(items.find((p) => p.id === v).action); }} options={items.map((p) => [p.id, p.name])} />
        <Select label="Completed action" value={action} onChange={setAction} options={ACTIONS} />
        <div>
          <p className="field mb-2">Proof (receipt or after photo)</p>
          {proof && <img src={proof} alt="Your proof" className="mb-3 max-h-56 rounded-xl border border-line" />}
          <FilePick label={proof ? "Replace photo" : "Upload proof"} onPick={(d) => setProof(d)} />
        </div>
        <Field label="Note to reviewer (optional)" area maxLength={300} value={note} onChange={setNote} />
        <button className="btn btn-primary" disabled={busy || !proof}>Submit for review</button>
      </Card>
      <Card mint>
        <p className="eyebrow">You could earn</p>
        <p className="mt-2 text-4xl font-bold">{POINTS[action]} pts</p>
        <p className="mt-3 text-[13px] text-muted">Points are added only after an admin approves. Each item can be rewarded once per action.</p>
      </Card>
    </form>
  );
}

function SubmitProof() {
  const wanted = useSearchParams().get("product");
  const { data, error } = useData("/api/products");
  if (!data) return <Loading error={error} />;
  const items = data.filter((p) => !p.claim || p.claim.status === "rejected");
  return (
    <>
      <PageHead eyebrow="Submit proof" title="Show what you did." sub="Upload a receipt or photo of the completed action." />
      {items.length ? <Form items={items} start={items.find((p) => p.id === wanted) || items[0]} />
        : <Empty href="/scan" cta="Scan an item">All your items are already claimed.</Empty>}
      <p className="mt-4 text-[13px] text-muted">Track claim status on your <Link className="font-semibold text-brand" href="/dashboard">dashboard</Link>.</p>
    </>
  );
}
export default () => <Guard><SubmitProof /></Guard>;
