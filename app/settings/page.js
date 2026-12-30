"use client";
import Card from "@/components/Card";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useApp } from "@/components/Providers";
import { Field, Guard, PageHead, useAction } from "@/components/ui";

function Settings() {
  const { user, setUser, signOut, theme, setTheme } = useApp();
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [run, busy] = useAction();
  const update = (body, msg) => run(async () => setUser(await api("PUT", "/api/me", body)), msg);
  const Row = ({ title, text, children }) => (
    <div className="flex items-center justify-between gap-3 border-t border-line py-4">
      <div><p className="text-[15px] font-bold">{title}</p><p className="text-[13px] text-muted">{text}</p></div>{children}
    </div>
  );
  return (
    <>
      <PageHead eyebrow="07 / Account settings" title="Make ReVanta yours." sub="Manage your profile, display preferences, and reward notifications." />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Card as="form" className="space-y-4" onSubmit={(e) => { e.preventDefault(); update({ name, email }, "Profile saved."); }}>
          <h2 className="h2">Profile</h2>
          <p className="text-sm text-muted">Your name and email are used for your account and verified rewards.</p>
          <Field label="Full name" required value={name} onChange={setName} />
          <Field label="Email address" type="email" required value={email} onChange={setEmail} />
          <button className="btn btn-primary" disabled={busy}>Save changes</button>
        </Card>
        <Card>
          <h2 className="h2 mb-4">Preferences</h2>
          <Row title="Appearance" text="Switch between light and dark.">
            <button className="pill cursor-pointer whitespace-nowrap" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Dark mode" : "Light mode"}</button>
          </Row>
          <Row title="Reward notifications" text="Show alerts on your dashboard about your claims.">
            <button role="switch" aria-checked={user.notifications} aria-label="Reward notifications" className="pill cursor-pointer" onClick={() => update({ notifications: !user.notifications })}>{user.notifications ? "On" : "Off"}</button>
          </Row>
          <div className="flex justify-between border-t border-line pt-4 text-[13px] font-semibold">
            <button className="cursor-pointer text-brand" onClick={() => { router.push("/"); setTimeout(signOut, 100); }}>Log out</button>
            <button className="cursor-pointer text-danger" onClick={async () => { if (!confirm("Reset all demo data?")) return; await api("POST", "/api/demo/reset"); signOut(); location.href = "/login"; }}>Reset demo data</button>
          </div>
        </Card>
      </div>
    </>
  );
}
export default () => <Guard role="any"><Settings /></Guard>;
