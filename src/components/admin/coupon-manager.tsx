"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Loader2, Plus, TicketPercent, Trash2 } from "lucide-react";
import { createCoupon, deleteCoupon, setCouponActive, type ActionState } from "@/app/admin/actions";
import { cn, formatMoney } from "@/lib/format";
import type { Coupon } from "@/lib/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

/** Dashboard panel: create coupon codes and switch them on or off. Codes work on every run. */
export function CouponManager({ coupons, needsMigration }: { coupons: Coupon[]; needsMigration: boolean }) {
  const [state, action, pending] = useActionState(createCoupon, {} as ActionState);
  const [flash, setFlash] = useState<ActionState | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setFlash(state);
    if (state.success) form.current?.reset();
  }, [state]);

  function run(id: string, fn: () => Promise<ActionState>) {
    setBusy(id);
    startTransition(async () => {
      setFlash(await fn());
      setBusy(null);
    });
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white p-4">
      <p className="flex items-center gap-2 font-display text-xl font-bold text-brand-900">
        <TicketPercent className="size-5" aria-hidden /> Coupons
      </p>
      <p className="text-sm text-slate-600">
        Players enter a code on the sign-up form to pay this price per player instead. Codes work on every run that costs more.
      </p>

      {needsMigration ? (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Coupons need a database update. Run <code>supabase/migrations/0009_coupons.sql</code> in the Supabase SQL editor.
        </p>
      ) : (
        <>
          <form ref={form} action={action} className="mt-3 flex flex-wrap items-end gap-2">
            <div className="min-w-36 flex-1">
              <label htmlFor="coupon-code" className="text-xs font-semibold text-slate-700">Code</label>
              <input id="coupon-code" name="code" required maxLength={20} placeholder="KX11" autoComplete="off" className="input-base mt-1 py-2 uppercase" />
            </div>
            <div className="w-32">
              <label htmlFor="coupon-price" className="text-xs font-semibold text-slate-700">Price per player</label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                <input id="coupon-price" name="price" type="number" inputMode="decimal" min={0} step={0.01} required defaultValue="11" className="input-base py-2 pl-7" />
              </div>
            </div>
            <Button type="submit" disabled={pending} className="h-[42px]">
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />} Create coupon
            </Button>
          </form>

          {flash?.error || flash?.success ? (
            <p role="status" className={cn("mt-3 rounded-md px-3 py-2 text-sm font-medium", flash.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800")}>
              {flash.error ?? flash.success}
            </p>
          ) : null}

          {coupons.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-100 rounded-md border border-slate-200">
              {coupons.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                  <p className="min-w-0 flex-1">
                    <span className="font-mono font-bold text-brand-900">{c.code}</span>
                    <span className="ml-2 text-sm text-slate-600">{formatMoney(c.price_cents)} per player</span>
                  </p>
                  <Badge tone={c.active ? "green" : "slate"}>{c.active ? "On" : "Off"}</Badge>
                  {busy === c.id ? (
                    <Loader2 className="size-5 animate-spin text-slate-400" />
                  ) : (
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => run(c.id, () => setCouponActive(c.id, !c.active))}>
                        {c.active ? "Switch off" : "Switch on"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${c.code}`}
                        onClick={() => confirm(`Delete coupon ${c.code}? Players who already used it keep their price.`) && run(c.id, () => deleteCoupon(c.id))}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
