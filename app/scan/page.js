"use client";
import Card from "@/components/Card";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Scan } from "lucide-react";
import { api } from "@/lib/api";
import { Field, FilePick, Guard, PageHead, Select, useAction } from "@/components/ui";
import { ScanArt } from "@/components/Art";
import { ACTIONS, CATEGORIES, CONDITIONS, FUNCTIONALITY } from "@/lib/constants";

const blank = { name: "", category: "Other", condition: "Good", functionality: "works", damage: "", preference: "auto", art: "box" };

function Scanner() {
  const router = useRouter();
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [form, setForm] = useState(null); // null until analyzed or entered manually
  const [confidence, setConfidence] = useState(0);
  const [run, busy] = useAction();
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const analyze = () => run(async () => {
    const r = await api("POST", "/api/scan", image ? { fileName } : { sample: true });
    const { confidence, ...fields } = r;
    setConfidence(confidence);
    setForm({ ...blank, ...fields });
  });
  const confirm = (e) => {
    e.preventDefault();
    run(async () => {
      const p = await api("POST", "/api/products", { ...form, image });
      router.push(`/recommendation?product=${p.id}`);
    });
  };

  return (
    <>
      <PageHead eyebrow="03 / AI scanner" title="What are you reviving?" sub="Take a clear photo of the whole item, or upload one. ReVanta suggests what to do next." />
      <div className="grid items-start gap-5 md:grid-cols-[2fr_1fr]">
        <div className="space-y-5">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold"><Scan size={18} className="text-brand" />Item preview</h2>
              <span className="pill">{image ? "Your photo" : "Sample"}</span>
            </div>
            <div className="grid h-80 place-items-center overflow-hidden rounded-xl bg-mint p-4">
              {image ? <img src={image} alt="Your item" className="max-h-full rounded-lg object-contain" /> : <ScanArt className="h-full max-w-full" />}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn btn-primary" onClick={analyze} disabled={busy}>{busy ? "Working…" : image ? "Analyze photo" : "Analyze sample"}</button>
              <FilePick onPick={(data, name) => { setImage(data); setFileName(name); setForm(null); }} />
              <button className="btn btn-outline" onClick={() => { setForm({ ...blank }); setConfidence(0); }}>Enter manually</button>
              {image && <button className="btn btn-outline" onClick={() => { setImage(null); setForm(null); }}>Remove photo</button>}
            </div>
            <p className="mt-3 text-xs text-muted">Supports JPG, PNG, and HEIC up to 10 MB.</p>
          </Card>

          {form && (
            <Card as="form" className="space-y-4" onSubmit={confirm}>
              <div>
                <h2 className="h2">Confirm the details</h2>
                <p className="mt-1 text-sm text-muted">{confidence ? `Suggested with ${confidence}% confidence. ` : "No suggestion, so fill these in. "}This is not a technical diagnosis.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Item name" required value={form.name} onChange={set("name")} />
                <Select label="Category" value={form.category} onChange={set("category")} options={CATEGORIES} />
                <Select label="Visible condition" value={form.condition} onChange={set("condition")} options={CONDITIONS} />
                <Select label="Does it work?" value={form.functionality} onChange={set("functionality")} options={FUNCTIONALITY.map((f) => [f.value, f.label])} />
                <Field label="Damage (optional)" value={form.damage} onChange={set("damage")} placeholder="e.g. loose joint" />
                <Select label="Your preference" value={form.preference} onChange={set("preference")} options={[["auto", "No preference"], ...ACTIONS]} />
              </div>
              <button className="btn btn-primary" disabled={busy}>Get recommendation</button>
            </Card>
          )}
        </div>
        <Card mint>
          <p className="eyebrow">A better scan</p>
          <h2 className="h2 mt-3">Show the whole item.</h2>
          <ul className="mt-3 space-y-3 text-[13px] text-muted">
            {["Use natural light and a plain background.", "Take one photo that shows the item’s condition.", "Avoid including faces, addresses, or personal details."].map((t) => (
              <li key={t} className="flex gap-2"><Check size={14} className="mt-0.5 shrink-0 text-brand" />{t}</li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
export default () => <Guard><Scanner /></Guard>;
