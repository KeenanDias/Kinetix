import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin, Signal, Users } from "lucide-react";
import { LiveRefresh } from "@/components/live-refresh";
import { PageSlide } from "@/components/page-slide";
import { RegistrationForm } from "@/components/registration-form";
import { RulesCallout } from "@/components/rules-callout";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { formatDate, formatMoney, formatTimeRange, spotsLeft } from "@/lib/format";
import { getPublicSession } from "@/lib/sessions";
import { SKILL_GUIDE } from "@/lib/skills";
import { SKILL_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Register" };

export default async function RegisterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getPublicSession(id);
  if (!session) notFound();

  const left = spotsLeft(session);
  const closed = left === 0 || new Date(session.starts_at) < new Date();

  return (
    <>
      <SiteHeader />
      <PageSlide>
      {/* Phones: one column that scrolls. Laptops and up: a slim session strip, then the form in three columns, so it fits on one screen. */}
      <main className="mx-auto max-w-2xl px-4 pt-6 lg:max-w-7xl lg:pt-4">
        <Link href="/#schedule" transitionTypes={["nav-back"]} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-brand-800 lg:hidden">
          <ArrowLeft className="size-4" /> All sessions
        </Link>

        <section className="mt-4 overflow-hidden rounded-md bg-brand-900 text-white lg:mt-0">
          <div className="p-5 lg:flex lg:items-center lg:gap-8 lg:px-6 lg:py-3">
            <div className="flex items-start justify-between gap-4 lg:block lg:shrink-0">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-volt-300">
                  <Link href="/#schedule" transitionTypes={["nav-back"]} className="mr-3 hidden items-center gap-1 normal-case tracking-normal text-white/80 hover:text-white lg:inline-flex">
                    <ArrowLeft className="size-3.5" /> All sessions
                  </Link>
                  Session {session.code}
                </p>
                <h1 className="mt-1 lg:text-2xl">{session.venue_name}</h1>
              </div>
              <p className="font-display text-3xl font-bold text-volt-400 lg:hidden">{formatMoney(session.price_cents)}</p>
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-2 text-sm text-white/85 sm:grid-cols-2 lg:mt-0 lg:flex lg:flex-1 lg:flex-wrap lg:gap-x-6 lg:gap-y-1">
              <div className="flex items-center gap-2"><CalendarDays className="size-4 text-volt-400" />{formatDate(session.starts_at, { weekday: "long", month: "long" })}</div>
              <div className="flex items-center gap-2"><Clock className="size-4 text-volt-400" />{formatTimeRange(session.starts_at, session.ends_at)}</div>
              <div className="flex items-start gap-2 sm:col-span-2"><MapPin className="mt-0.5 size-4 shrink-0 text-volt-400" />{session.venue_address}</div>
              <div className="flex items-center gap-2"><Signal className="size-4 text-volt-400" />{SKILL_LABELS[session.skill_level]} required</div>
              <div className="flex items-center gap-2"><Users className="size-4 text-volt-400" />{left} of {session.max_players} spots left</div>
            </dl>
            <p className="hidden shrink-0 font-display text-3xl font-bold text-volt-400 lg:block">
              {formatMoney(session.price_cents)}<span className="ml-1 font-sans text-xs font-semibold text-white/70">/ player</span>
            </p>
          </div>
        </section>

        {/* Full rules box on phones; on laptops a one-line version keeps the form on screen. */}
        <div className="mt-6 lg:hidden">
          <RulesCallout skill={session.skill_level} />
        </div>
        <p className="mt-3 hidden items-center gap-2 rounded-md border border-l-4 border-slate-200 border-l-flame-500 bg-white px-4 py-2 text-sm text-slate-700 lg:flex">
          <Signal className="size-4 shrink-0 text-brand-600" aria-hidden />
          <span className="min-w-0 flex-1 truncate" title={SKILL_GUIDE[session.skill_level].summary}>
            <b className="text-slate-900">{SKILL_LABELS[session.skill_level]}:</b> {SKILL_GUIDE[session.skill_level].summary} Court shoes required, arrive 10 minutes early, cancel 24 hours ahead for a refund.
          </span>
          <Link href="/rules" target="_blank" className="shrink-0 font-bold text-brand-700 underline-offset-4 hover:underline">
            Full rules
          </Link>
        </p>

        {closed ? (
          <div className="mt-6 rounded-md border border-slate-200 bg-white p-6 text-center">
            <Badge tone="red">{left === 0 ? "Sold out" : "Registration closed"}</Badge>
            <p className="mt-3 text-slate-600">This session is no longer taking registrations.</p>
            <Link href="/#schedule" transitionTypes={["nav-back"]} className={buttonClasses("primary", "md", "mt-4")}>Find another session</Link>
          </div>
        ) : (
          <RegistrationForm session={session} />
        )}
      </main>
      </PageSlide>
      <SiteFooter />
      {/* Keeps "spots left" / sold-out current while someone fills in the form. Typed values are kept. */}
      <LiveRefresh everyMs={30_000} />
    </>
  );
}
