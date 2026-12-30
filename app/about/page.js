"use client";
import Card from "@/components/Card";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { POINTS } from "@/lib/constants";

const STEPS = [
  ["Scan", "Upload a photo. ReVanta suggests the category, name and visible condition. You confirm or correct it."],
  ["Choose", "Simple rules suggest repair, donation, resale or recycling and explain why."],
  ["Act", "Find a place on the map or post a listing, then complete the action."],
  ["Earn", "Submit proof. An admin reviews it, and approval adds points to your wallet."],
];

export default function About() {
  return (
    <>
      <PageHead eyebrow="About ReVanta" title="Keep good things in use." sub="ReVanta helps you decide what to do with an unwanted, damaged or unused product, and rewards you for following through." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([t, d], i) => (
          <Card key={t}><p className="eyebrow">0{i + 1}</p><h2 className="h2 mt-2">{t}</h2><p className="mt-2 text-sm text-muted">{d}</p></Card>
        ))}
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="h2">Points per verified action</h2>
          <dl className="mt-3 divide-y divide-line">
            {Object.entries(POINTS).map(([a, p]) => <div key={a} className="flex justify-between py-3 text-sm"><dt>{a}</dt><dd className="font-bold text-brand">{p} pts</dd></div>)}
          </dl>
        </Card>
        <Card mint>
          <h2 className="h2">What to expect</h2>
          <p className="mt-3 text-sm text-muted">Points have no cash value. Image suggestions are not a technical diagnosis. There is no payment, shipping or chat, and ReVanta does not claim measured waste or carbon savings.</p>
          <Link href="/scan" className="btn btn-primary mt-5">Scan an item</Link>
        </Card>
      </div>
    </>
  );
}
