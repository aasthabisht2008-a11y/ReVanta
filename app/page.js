"use client";
import Card from "@/components/Card";
import { ArrowRight, Heart, Recycle, Tag, Wrench } from "lucide-react";
import Hero from "@/components/Hero";

const WAYS = [
  ["Repair", Wrench, "Fix what you already own. Start with a local repair partner."],
  ["Donate", Heart, "Pass it on to someone who can put it to good use."],
  ["Resell", Tag, "Find a new home for your item and get some value back."],
  ["Recycle", Recycle, "Find the right drop-off for materials at the end of their life."],
];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="mt-16">
        <p className="eyebrow">The circular playbook</p>
        <h2 className="mt-2 text-4xl font-bold tracking-[-0.04em]">Four ways to give items a second life.</h2>
        <p className="mt-2 text-sm text-muted">Start with a scan or pick the path that fits your item.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WAYS.map(([name, Icon, text]) => (
            <Card key={name} href={`/recommendation?action=${name}`} className="group transition-colors hover:border-primary"
              title={name} description={text}
              image={<span className="icon-box"><Icon size={18} /></span>}
              action={<ArrowRight size={15} className="text-muted group-hover:text-brand" />} />
          ))}
        </div>
      </section>
    </>
  );
}
