"use client";
import Card from "@/components/Card";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { api } from "@/lib/api";
import { useApp } from "@/components/Providers";
import { useAction } from "@/components/ui";
import { ItemArt } from "@/components/Art";

export default function Login() {
  const { user, signIn } = useApp();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [run, busy] = useAction();
  const signup = mode === "signup";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!user) return;
    const home = user.role === "admin" ? "/admin/claims" : "/dashboard";
    // Only follow same-site paths.
    router.replace(next && /^\/(?![\/\\])/.test(next) ? next : home);
  }, [user, next, router]);

  const submit = (e) => {
    e.preventDefault();
    run(async () => signIn(await api("POST", `/api/auth/${mode}`, form)));
  };
  const demo = (email, password) => run(async () => signIn(await api("POST", "/api/auth/login", { email, password })));

  return (
    <div className="grid items-start gap-6 md:grid-cols-[1.24fr_1fr]">
      <Card className="!p-8">
        <p className="eyebrow">01 / Your ReVanta account</p>
        <h1 className="title">{signup ? "Make it count." : "Welcome back."}</h1>
        <p className="sub">{signup ? "Create an account to track your actions and earn rewards." : "Log in to keep track of the good your items are doing."}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-full bg-mint-soft p-1">
          {[["login", "Log in"], ["signup", "Sign up"]].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={`btn py-3 ${mode === id ? "btn-primary" : "bg-mint"}`}>{label}</button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          {signup && <label className="field">Full name<input className="input" required autoComplete="name" placeholder="Alex Morgan" value={form.name} onChange={set("name")} /></label>}
          <label className="field">Email address<input className="input" type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} /></label>
          <div>
            <label className="field" htmlFor="pw">Password</label>
            <div className="relative">
              <input id="pw" className="input pr-11" type={show ? "text" : "password"} required minLength={signup ? 8 : undefined} autoComplete={signup ? "new-password" : "current-password"} placeholder="••••••••••" value={form.password} onChange={set("password")} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/3 cursor-pointer text-muted" onClick={() => setShow(!show)}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {signup && <p className="mt-3 text-xs text-muted">Use at least 8 characters.</p>}
          </div>
          <button className="btn btn-primary w-full py-3" disabled={busy}>{signup ? "Create account" : "Log in"}</button>
        </form>
        <p className="mt-4 text-xs text-muted">{signup ? "You’ll earn points after an admin verifies a completed action." : "Verified actions and points are saved to your account."}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-xs text-muted">
          Demo:
          <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => demo("alex@example.com", "password123")}>User (Alex)</button>
          <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => demo("jamie@example.com", "password123")}>Seller (Jamie)</button>
          <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => demo("admin@revanta.demo", "admin12345")}>Admin</button>
        </div>
      </Card>
      <Card mint className="!p-8">
        <p className="eyebrow">The second-life club</p>
        <h2 className="mt-4 text-[44px] font-bold leading-[1.08] tracking-[-0.04em]">Small actions.<br />Lasting impact.</h2>
        <p className="mt-4 text-muted">Turn unused items into useful ones. Your dashboard tracks every repair, donation, resale, and recycle.</p>
        <div className="mt-6 grid place-items-center rounded-xl bg-mint-soft py-8"><ItemArt kind="chair" /></div>
      </Card>
    </div>
  );
}
