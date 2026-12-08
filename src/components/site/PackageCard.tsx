import Link from "next/link";
import { Check } from "lucide-react";
import clsx from "clsx";
import type { HealthPackage } from "@/lib/clinic";

export function PackageCard({ p }: { p: HealthPackage }) {
  const dark = !!p.featured;
  return (
    <article
      className={clsx(
        "flex h-full flex-col gap-5 rounded-[28px] p-9",
        dark ? "bg-teal-dark text-white shadow-[0_40px_70px_-40px_rgb(20_84_91/0.7)] md:-translate-y-3" : "border border-line-teal bg-white text-ink",
      )}
    >
      <span className={clsx("self-start rounded-full px-3 py-2 text-xs font-semibold tracking-[0.08em] uppercase", dark ? "bg-white/10 text-teal-light" : "bg-teal-tint text-teal")}>{p.tag}</span>
      <h3 className="text-2xl leading-tight font-bold tracking-[-0.02em]">{p.title}</h3>
      <p className="text-[15px] leading-relaxed opacity-80">{p.description}</p>
      <div className={clsx("border-y py-4", dark ? "border-white/15" : "border-line")}>
        <div className="text-[13px] opacity-70">Price</div>
        <div className="mt-1 text-[15px] font-bold">{p.price ? `SAR ${p.price}` : <span className="font-medium opacity-80">To be confirmed by clinic</span>}</div>
      </div>
      <ul className="flex grow flex-col gap-3">
        {p.items.map((i) => (
          <li key={i} className="flex gap-2.5 text-[15px] leading-normal"><Check className="size-5 shrink-0 opacity-85" aria-hidden="true" />{i}</li>
        ))}
      </ul>
      <Link href={`/book?package=${p.slug}`}
        className={clsx("flex h-[52px] items-center justify-center rounded-[14px] text-[15px] font-semibold transition", dark ? "bg-white text-teal-dark hover:bg-teal-tint" : "bg-teal text-white hover:bg-teal-dark")}>
        {p.cta}
      </Link>
    </article>
  );
}
