import Link from "next/link";
import { ArrowRight, Clock, MapPin, Signal } from "lucide-react";
import { cn, formatDate, formatMoney, formatTimeRange, mapsUrl, spotsLeft } from "@/lib/format";
import { SKILL_LABELS, type PublicSession } from "@/lib/types";
import { Badge } from "./ui/badge";
import { buttonClasses } from "./ui/button";

/** "THU" / "18" / "DEC" in the org's timezone, for the scoreboard date block. */
function dateParts(iso: string) {
  return {
    weekday: formatDate(iso, { month: undefined, day: undefined }),
    day: formatDate(iso, { weekday: undefined, month: undefined }),
    month: formatDate(iso, { weekday: undefined, day: undefined }),
  };
}

export function SessionCard({ session }: { session: PublicSession }) {
  const left = spotsLeft(session);
  const soldOut = left === 0;
  // Urgency only when it's real: 3 or fewer spots, straight from approved registrations.
  const almostFull = !soldOut && left <= 3;
  const pct = Math.min(100, Math.round((session.filled_spots / session.max_players) * 100));
  const d = dateParts(session.starts_at);

  return (
    <article
      className={cn(
        "reveal group relative flex flex-col overflow-hidden rounded-md border bg-white transition duration-200",
        soldOut ? "border-slate-200" : "border-slate-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/10",
      )}
    >
      {almostFull && (
        <span className="absolute right-3 top-3 z-10 rounded-sm bg-flame-500 px-2 py-1 text-xs font-extrabold uppercase tracking-wide text-brand-950 shadow-md">
          Only {left} left
        </span>
      )}

      <div className="flex gap-4 p-5 pb-4">
        {/* Scoreboard date */}
        <div className={cn("grid w-16 shrink-0 place-items-center rounded-md py-2 text-center", soldOut ? "bg-slate-200 text-slate-500" : "bg-brand-900 text-white")}>
          <span className={cn("text-[11px] font-bold uppercase tracking-widest", soldOut ? "" : "text-volt-400")}>{d.weekday}</span>
          <span className="font-display text-3xl font-extrabold leading-none tabular-nums">{d.day}</span>
          <span className="text-[11px] font-semibold uppercase tracking-widest opacity-80">{d.month}</span>
        </div>
        <div className={cn("min-w-0 flex-1", almostFull && "pt-6")}>
          <p className="flex items-center gap-1.5 whitespace-nowrap font-display text-lg font-bold leading-tight text-slate-900 lg:text-[15px]">
            <Clock className="size-4 shrink-0 text-slate-400" />
            {formatTimeRange(session.starts_at, session.ends_at)}
          </p>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-700">
            <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
            <span className="min-w-0">
              <span className="font-semibold text-slate-900">{session.venue_name}</span>
              <br />
              <a href={mapsUrl(session.venue_address)} target="_blank" rel="noreferrer" className="text-slate-500 underline-offset-2 hover:underline">
                {session.venue_address}
              </a>
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 pb-5">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2">
            <Signal className="size-4 text-slate-400" />
            <Badge tone="brand">{SKILL_LABELS[session.skill_level]}</Badge>
          </p>
          <p className="text-right">
            <span className="font-display text-2xl font-extrabold text-brand-900">{formatMoney(session.price_cents)}</span>
            <span className="ml-1 text-xs text-slate-500">/ player</span>
          </p>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-sm">
            <span className="font-display text-lg font-bold tabular-nums text-brand-900">
              {session.filled_spots}
              <span className="text-slate-400">/{session.max_players}</span>
              <span className="ml-1.5 font-sans text-xs font-semibold text-slate-500">confirmed</span>
            </span>
            {soldOut ? (
              <Badge tone="red">Sold out</Badge>
            ) : (
              <span className={cn("text-xs font-bold uppercase tracking-wide", almostFull ? "text-flame-600" : "text-emerald-700")}>
                {left} spot{left === 1 ? "" : "s"} left
              </span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-sm bg-slate-100" role="progressbar" aria-label="Spots filled" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={cn("h-full rounded-sm transition-[width] duration-700", soldOut ? "bg-slate-400" : almostFull ? "bg-flame-500" : "bg-brand-500")}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-auto">
          {soldOut ? (
            <span className={buttonClasses("outline", "lg", "w-full cursor-not-allowed text-slate-400")} aria-disabled>
              Sold Out
            </span>
          ) : (
            <Link
              href={`/drop-ins/${session.id}/register`}
              transitionTypes={["nav-forward"]}
              className={buttonClasses("volt", "lg", "w-full transition-transform active:scale-[0.98]")}
            >
              Register Now <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
