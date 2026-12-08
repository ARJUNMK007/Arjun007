"use client";

import Image from "next/image";
import { useState } from "react";
import { articles } from "@/lib/clinic";

export function BlogList() {
  const cats = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];
  const [c, setC] = useState("All");
  const list = articles.filter((a) => c === "All" || a.category === c);
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-10">
        <h2 className="text-[26px] font-bold">Latest articles</h2>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {cats.map((x) => <button key={x} type="button" className="pill" aria-pressed={c === x} onClick={() => setC(x)}>{x}</button>)}
        </div>
      </div>
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => (
          <article key={a.slug} className="group flex flex-col gap-4">
            <div className="zoom relative h-[230px] rounded-3xl bg-[#ddebee]">
              <Image src={a.image} alt="" fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover" />
            </div>
            <div className="flex items-center gap-2.5 text-[13px] text-ink-2">
              <span className="font-semibold text-teal">{a.category}</span><span aria-hidden="true">·</span>
              <span>{a.date ?? "Draft – awaiting medical review"}</span>
            </div>
            <h3 className="text-[21px] leading-snug font-bold transition group-hover:text-teal">{a.title}</h3>
          </article>
        ))}
      </div>
    </div>
  );
}
