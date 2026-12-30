"use client";
import Card from "@/components/Card";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { Field, FilePick, Guard, Loading, PageHead, Photo, Select, useAction, useData } from "@/components/ui";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";

const from = (p) => ({ productId: p?.id || "", title: p?.name || "", category: p?.category || "Furniture", condition: p?.condition || "Good", image: p?.image || null, type: p?.action === "Donate" ? "Donate" : "Resell" });

function Form({ products, start }) {
  const router = useRouter();
  const [f, setF] = useState({ price: "", description: "", shareLocation: false, ...from(start) });
  const [run, busy] = useAction();
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const pickItem = (id) => setF((x) => ({ ...x, ...from(products.find((p) => p.id === id)) }));
  const submit = (e) => {
    e.preventDefault();
    run(async () => { const l = await api("POST", "/api/listings", f); router.push(`/listings/${l.id}`); }, "Listing published.");
  };
  const art = products.find((p) => p.id === f.productId)?.art;
  return (
    <form onSubmit={submit} className="grid items-start gap-5 md:grid-cols-[1.6fr_1fr]">
      <Card className="space-y-4">
        <Select label="Start from a scanned item (optional)" value={f.productId} onChange={pickItem} options={[["", "New listing"], ...products.map((p) => [p.id, p.name])]} />
        <Field label="Title" required maxLength={60} value={f.title} onChange={set("title")} placeholder="Oak dining chair" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" value={f.category} onChange={set("category")} options={CATEGORIES} />
          <Select label="Condition" value={f.condition} onChange={set("condition")} options={CONDITIONS} />
          <Select label="Listing type" value={f.type} onChange={set("type")} options={[["Resell", "Sell"], ["Donate", "Give away"]]} />
          {f.type === "Resell" && <Field label="Price ($)" type="number" min="1" step="1" required value={f.price} onChange={set("price")} />}
        </div>
        <Field label="Description" area required maxLength={500} value={f.description} onChange={set("description")} placeholder="Condition, size, pickup details" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[var(--primary)]" checked={f.shareLocation} onChange={(e) => set("shareLocation")(e.target.checked)} />Show my approximate area on the map</label>
        <button className="btn btn-primary" disabled={busy}>Publish listing</button>
      </Card>
      <Card>
        <p className="eyebrow mb-3">Photo</p>
        <Photo src={f.image} art={art} />
        <div className="mt-3"><FilePick onPick={set("image")} /></div>
        <p className="mt-3 text-xs text-muted">No payment or shipping. Buyers send a request and you arrange pickup.</p>
      </Card>
    </form>
  );
}

function CreateListing() {
  const id = useSearchParams().get("product");
  const { data, error } = useData("/api/products");
  return (
    <>
      <PageHead eyebrow="Create listing" title="Give it a new home." sub="Post an item for resale or donation." />
      {data ? <Form products={data} start={data.find((p) => p.id === id)} /> : <Loading error={error} />}
    </>
  );
}
export default () => <Guard><CreateListing /></Guard>;
