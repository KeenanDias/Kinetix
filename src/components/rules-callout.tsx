import Link from "next/link";
import { ArrowRight, ChevronDown, Footprints, RotateCw, ShieldAlert, Signal, Timer } from "lucide-react";
import { SKILL_GUIDE } from "@/lib/skills";
import { SKILL_LABELS, type SkillLevel } from "@/lib/types";

/** Game rules shown on every register page and on /rules. */
export const GAME_RULES = [
  { icon: RotateCw, title: "Rotation & play", body: "Teams rotate every game, and winners stay on for a maximum of 2 games. We play standard indoor rules with rally scoring to 25. Call your own lines and touches honestly." },
  { icon: Footprints, title: "Court shoes required", body: "Clean, non-marking indoor shoes only. Outdoor shoes are not allowed on the court. Knee pads are recommended." },
  { icon: ShieldAlert, title: "Safety", body: "Never go under the net into the other team's court. If a stray ball comes onto the court, call \"ball\" right away. Play stops and the point is replayed. Report any injury to the host." },
  { icon: Timer, title: "Arrival & cancellations", body: "Arrive 10 minutes early to warm up. Cancel at least 24 hours before the session to be eligible for a refund or transfer. No-shows are not refunded." },
];

export function RulesCallout({ skill }: { skill: SkillLevel }) {
  const guide = SKILL_GUIDE[skill];
  return (
    <details className="group rounded-md border border-l-4 border-volt-500/60 border-l-flame-500 bg-volt-400/10 open:bg-white" open>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold text-brand-900 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <ShieldAlert className="size-5 text-flame-600" />
          Rules &amp; skill expectations
        </span>
        <ChevronDown className="size-5 text-slate-500 transition-transform group-open:rotate-180" />
      </summary>
      <ul className="space-y-4 px-4">
        <li className="flex gap-3">
          <Signal className="mt-0.5 size-5 shrink-0 text-brand-600" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Skill level: {SKILL_LABELS[skill]}</p>
            <p className="text-sm text-slate-600">{guide.summary} Please be honest about your level, because balanced teams make better games for everyone.</p>
          </div>
        </li>
        {GAME_RULES.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-brand-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-600">{body}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-5 pt-4">
        <Link href="/rules" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 underline-offset-4 hover:underline">
          Full rules and what each skill level means <ArrowRight className="size-4" />
        </Link>
      </p>
    </details>
  );
}
