"use client";
import Card from "@/components/Card";
import { useState } from "react";
import { api } from "@/lib/api";
import { Field, Guard, Loading, PageHead, Select, Tabs, useAction, useData } from "@/components/ui";
import { CATEGORIES, CITY } from "@/lib/constants";

const BLANK = {
  services: { name: "", action: "Repair", categories: [], address: "", lat: CITY.lat, lng: CITY.lng, hours: "", contact: "" },
  rewards: { name: "", cost: "", description: "", available: true },
};

function Editor({ kind, entry, onDone, onCancel }) {
  const [f, setF] = useState(entry);
  const [run, busy] = useAction();
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const submit = (e) => {
    e.preventDefault();
    run(async () => { await api(f.id ? "PUT" : "POST", `/api/admin/${kind}${f.id ? `/${f.id}` : ""}`, f); await onDone(); }, "Saved.");
  };
  return (
    <Card as="form" onSubmit={submit} className="space-y-4">
      <h2 className="h2">{f.id ? "Edit" : "Add"} {kind === "services" ? "service location" : "reward"}</h2>
      <Field label="Name" required value={f.name} onChange={set("name")} />
      {kind === "services" ? (<>
        <Select label="Action" value={f.action} onChange={set("action")} options={["Repair", "Donate", "Recycle"]} />
        <fieldset><legend className="field mb-2">Accepted categories</legend>
          <div className="flex flex-wrap gap-1.5">{CATEGORIES.map((c) => {
            const on = f.categories.includes(c);
            return <button type="button" key={c} aria-pressed={on} className={`pill cursor-pointer ${on ? "!bg-primary !text-on-primary" : ""}`} onClick={() => set("categories")(on ? f.categories.filter((x) => x !== c) : [...f.categories, c])}>{c}</button>;
          })}</div>
        </fieldset>
        <Field label="Address" required value={f.address} onChange={set("address")} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Latitude" type="number" step="any" required value={f.lat} onChange={set("lat")} />
          <Field label="Longitude" type="number" step="any" required value={f.lng} onChange={set("lng")} />
        </div>
        <Field label="Opening hours" value={f.hours} onChange={set("hours")} />
        <Field label="Contact (optional)" value={f.contact} onChange={set("contact")} />
      </>) : (<>
        <Field label="Point cost" type="number" min="1" step="1" required value={f.cost} onChange={set("cost")} />
        <Field label="Description" area value={f.description} onChange={set("description")} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[var(--primary)]" checked={f.available} onChange={(e) => set("available")(e.target.checked)} />Available to redeem</label>
      </>)}
      <div className="flex gap-2"><button className="btn btn-primary" disabled={busy}>Save</button>{f.id && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}</div>
    </Card>
  );
}

function Manage() {
  const { data, error, reload } = useData("/api/admin/catalog");
  const [kind, setKind] = useState("services");
  const [edit, setEdit] = useState(null);
  const [version, setVersion] = useState(0);
  const [run, busy] = useAction();
  if (!data) return <Loading error={error} />;
  const reset = () => { setEdit(null); setVersion((v) => v + 1); };
  const remove = (x) => confirm(`Delete “${x.name}”?`) && run(async () => { await api("DELETE", `/api/admin/${kind}/${x.id}`); reset(); await reload(); }, "Deleted.");
  return (
    <>
      <PageHead eyebrow="Admin / Directory" title="Services and rewards." sub="Changes appear on the user map and wallet straight away." />
      <Tabs value={kind} onChange={(k) => { setKind(k); reset(); }} tabs={[["services", `Services (${data.services.length})`], ["rewards", `Rewards (${data.rewards.length})`]]} />
      <div className="grid items-start gap-5 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          {data[kind].map((x) => (
            <Card key={x.id} className="flex flex-wrap items-center gap-3 !p-4">
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-bold">{x.name}</p>
                <p className="text-xs text-muted">{kind === "services" ? `${x.action} · ${x.categories.join(", ")} · ${x.address}` : `${x.cost} pts · ${x.available ? "Available" : "Unavailable"}`}</p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => { setEdit(x); setVersion((v) => v + 1); scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => remove(x)}>Delete</button>
            </Card>
          ))}
        </div>
        <Editor key={`${kind}-${version}`} kind={kind} entry={edit || BLANK[kind]} onCancel={reset} onDone={async () => { reset(); await reload(); }} />
      </div>
    </>
  );
}
export default () => <Guard role="admin"><Manage /></Guard>;
