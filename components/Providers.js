"use client";
import { createContext, Suspense, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export default function Providers({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [theme, setThemeState] = useState("light");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setThemeState(document.documentElement.classList.contains("dark") ? "dark" : "light");
    import("@/lib/mock/server")
      .then(() => api("GET", "/api/me").then(setUser).catch(() => {}))
      .then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const setTheme = useCallback((t) => {
    setThemeState(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    try { localStorage.setItem("revanta.theme", t); } catch {}
  }, []);
  const notify = useCallback((message, error) => setToast({ message, error, key: Date.now() }), []);
  const signIn = ({ token, user }) => { localStorage.setItem("revanta.token", token); setUser(user); };
  const signOut = () => { localStorage.removeItem("revanta.token"); setUser(null); };

  return (
    <Ctx.Provider value={{ user, setUser, signIn, signOut, theme, setTheme, notify }}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-[1052px] flex-1 px-6 py-10">
          {ready ? <Suspense>{children}</Suspense> : <p className="sub">Loading…</p>}
        </main>
        <Footer />
      </div>
      <div aria-live="polite" className="fixed inset-x-0 bottom-5 z-[2000] flex justify-center px-4">
        {toast && (
          <div key={toast.key} className={`rounded-full border border-line px-5 py-3 text-sm font-semibold shadow-lg ${toast.error ? "bg-danger-soft text-danger" : "bg-card text-ink"}`}>
            {toast.message}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
