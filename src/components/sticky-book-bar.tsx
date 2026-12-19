"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

/**
 * Phones only: a slim "book the next game" bar that slides up once the hero is off screen,
 * and gets out of the way while the session list itself is on screen.
 */
export function StickyBookBar({ href, label, detail }: { href: string; label: string; detail: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const list = document.getElementById("schedule");
    if (!hero || !list) return;
    const seen = new Map<Element, boolean>([
      [hero, true],
      [list, false],
    ]);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShow(!seen.get(hero) && !seen.get(list));
    });
    io.observe(hero);
    io.observe(list);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 transition duration-300 lg:hidden",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
      aria-hidden={!show}
    >
      <Link
        href={href}
        transitionTypes={["nav-forward"]}
        tabIndex={show ? 0 : -1}
        className="flex items-center gap-3 rounded-md bg-brand-900 px-4 py-3 text-white shadow-2xl ring-1 ring-volt-400/40 active:scale-[0.98]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-volt-400">{label}</span>
          <span className="block truncate text-sm font-semibold">{detail}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-volt-400 px-3 py-2 text-sm font-bold text-brand-950">
          Book <ArrowRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}
