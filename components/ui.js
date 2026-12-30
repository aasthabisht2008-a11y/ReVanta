"use client";
import Card from "./Card";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "./Providers";
import { ItemArt } from "./Art";

export function PageHead({ eyebrow, title, sub }) {
  return (
    <div className="mb-8">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="title">{title}</h1>
      {sub && <p className="sub">{sub}</p>}
    </div>
  );
}

// Client-side route protection. The mock server enforces the same rules on every request.
export function Guard({ role = "user", children }) {
  const { user } = useApp();
  const router = useRouter();
  const allowed = user && (role === "any" || user.role === role);
  useEffect(() => {
    if (!user) router.replace(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
    else if (!allowed) router.replace(user.role === "admin" ? "/admin/claims" : "/dashboard");
  }, [user, allowed, router]);
  return allowed ? children : <p className="sub">Redirecting…</p>;
}

export function useData(url) {
  const [state, setState] = useState({ data: null, error: null });
  const reload = useCallback(() => api("GET", url).then((data) => setState({ data, error: null })).catch((e) => setState({ data: null, error: e.message })), [url]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

// Runs a write request, shows errors and success as toasts, and blocks double clicks.
export function useAction() {
  const { notify } = useApp();
  const [busy, setBusy] = useState(false);
  const run = async (fn, success) => {
    setBusy(true);
    try { const out = await fn(); if (success) notify(success); return out ?? true; }
    catch (e) { notify(e.message, true); return null; }
    finally { setBusy(false); }
  };
  return [run, busy];
}

export const Loading = ({ error }) => <p className="sub" role={error ? "alert" : undefined}>{error || "Loading…"}</p>;
export const Empty = ({ children, href, cta }) => (
  <Card className="text-center text-sm text-muted">
    <p>{children}</p>
    {href && <Link href={href} className="btn btn-primary mt-4">{cta}</Link>}
  </Card>
);

const TONE = { pending: "pill-amber", "In review": "pill-amber", reserved: "pill-amber", hidden: "pill-amber", rejected: "pill-danger", declined: "pill-danger", removed: "pill-danger", "Proof rejected": "pill-danger" };
// `claim` uses claim wording; listing requests and redemptions show the raw status.
export const Status = ({ value, claim }) => <span className={`pill capitalize ${TONE[value] || ""}`}>{claim && value === "pending" ? "In review" : claim && value === "approved" ? "Verified" : value}</span>;

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2" role="tablist">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => onChange(id)} className={`btn btn-sm ${value === id ? "btn-primary" : "btn-outline"}`}>{label}</button>
      ))}
    </div>
  );
}

export function Photo({ src, art, className = "h-52" }) {
  return (
    <div className={`grid place-items-center overflow-hidden rounded-xl bg-mint-soft ${className}`}>
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <ItemArt kind={art} />}
    </div>
  );
}

// Reads an image, shrinks it and returns a small data URL so it fits in browser storage.
export function FilePick({ label = "Upload a photo", onPick, className = "btn btn-outline" }) {
  const { notify } = useApp();
  const change = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(jpe?g|png|heic)$/i.test(file.name)) return notify("Use a JPG, PNG or HEIC image.", true);
    if (file.size > 10 * 1024 * 1024) return notify("The image must be 10 MB or smaller.", true);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 640 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      onPick(c.toDataURL("image/jpeg", 0.72), file.name);
    };
    img.onerror = () => { URL.revokeObjectURL(url); notify("This browser cannot open that image. Try JPG or PNG.", true); };
    img.src = url;
  };
  return (
    <label className={`${className} focus-within:outline-2 focus-within:outline-primary`}>
      <Upload size={15} />{label}
      <input type="file" accept=".jpg,.jpeg,.png,.heic" className="sr-only" onChange={change} />
    </label>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="field">{label}
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}
      </select>
    </label>
  );
}

export function Field({ label, value, onChange, area, ...rest }) {
  const Tag = area ? "textarea" : "input";
  return (
    <label className="field">{label}
      <Tag className="input" value={value} onChange={(e) => onChange(e.target.value)} rows={area ? 3 : undefined} {...rest} />
    </label>
  );
}
