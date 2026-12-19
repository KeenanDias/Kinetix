import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Eye, Flame, MessageCircle, PlayCircle } from "lucide-react";
import { PageSlide } from "@/components/page-slide";
import { Photo } from "@/components/photo";
import { GAME_RULES } from "@/components/rules-callout";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { buttonClasses } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/format";
import { SKILL_GUIDE, SKILL_ORDER } from "@/lib/skills";
import { SKILL_LABELS, type SkillLevel } from "@/lib/types";

export const metadata: Metadata = {
  title: "Rules & Skill Levels",
  description: "What each Kinetix skill level means, the game rules, and how to get better every week.",
};

// Full class names so Tailwind keeps them.
const LEVEL_STYLE: Record<SkillLevel, { bar: string; chip: string }> = {
  beginner: { bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  intermediate: { bar: "bg-brand-500", chip: "bg-brand-50 text-brand-800 ring-brand-200" },
  intermediate_plus: { bar: "bg-flame-500", chip: "bg-orange-50 text-orange-800 ring-orange-200" },
  advanced: { bar: "bg-brand-900", chip: "bg-brand-900 text-volt-400 ring-brand-900" },
};

const IMPROVE = [
  { icon: Flame, title: "Try your hardest", body: "Go for every ball and play every rally like it matters. Effort is the one thing you control, and it's what makes the games fun for everyone." },
  { icon: MessageCircle, title: "Ask other players", body: "Ask a stronger player what they saw, or ask the setter what kind of set you like. Most players are happy to share tips and tricks between games." },
  { icon: PlayCircle, title: "Watch the game videos", body: "We post videos of drop-ins on YouTube. Watch your own touches: your footwork, where your passes go, and what you do between plays." },
  { icon: Eye, title: "Pick one thing per week", body: "Work on one skill each session, like your serve toss or calling the ball. Small habits add up faster than trying to fix everything at once." },
];

export default function RulesPage() {
  return (
    <>
      <SiteHeader />
      <PageSlide>
        {/* Banner with a faded photo; the navy fade keeps the text readable on every screen. */}
        <section className="relative overflow-hidden border-b-4 border-volt-400 bg-brand-950 text-white">
          <div className="absolute inset-0 opacity-50 sm:left-auto sm:w-1/2">
            <Photo name="attack-21" priority decorative className="photo-in" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/90 to-brand-950/30 sm:via-brand-950/80" />
          <div className="relative mx-auto max-w-5xl px-4 py-10 sm:py-16">
            <p className="rise-in text-xs font-bold uppercase tracking-widest text-volt-400">How we play</p>
            <h1 className="rise-in mt-1 [--d:100ms]">Rules &amp; skill levels</h1>
            <p className="rise-in mt-3 max-w-lg text-white/85 [--d:200ms]">
              Every session has a skill level. Pick the one that matches how you play today, so teams are balanced and everyone gets good rallies.
            </p>
            <nav className="rise-in mt-5 flex flex-wrap gap-2 [--d:300ms]" aria-label="On this page">
              {[...SKILL_ORDER.map((l) => [l, SKILL_LABELS[l]] as const), ["game-rules", "Game rules"] as const, ["improve", "Getting better"] as const].map(([id, label]) => (
                <a key={id} href={`#${id}`} className="rounded-md border border-white/20 bg-brand-900/70 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur-sm hover:border-volt-400 hover:text-volt-300">
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        <main className="mx-auto max-w-5xl px-4">
          {/* Skill levels */}
          <section className="pt-12" aria-labelledby="levels">
            <h2 id="levels" className="text-brand-900">Skill levels</h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Be honest about your level. If you&apos;re between two, start with the lower one and move up once you&apos;re comfortable. The host may ask you to
              try a different level so games stay balanced.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {SKILL_ORDER.map((level) => {
                const g = SKILL_GUIDE[level];
                const style = LEVEL_STYLE[level];
                return (
                  <article key={level} id={level} className="reveal scroll-mt-20 overflow-hidden rounded-md border border-slate-200 bg-white">
                    <div className={cn("h-1.5", style.bar)} />
                    <div className="p-5">
                      <span className={cn("inline-flex rounded-sm px-2 py-0.5 text-xs font-bold uppercase tracking-wider ring-1 ring-inset", style.chip)}>
                        {SKILL_LABELS[level]}
                      </span>
                      <p className="mt-3 font-semibold text-slate-900">{g.summary}</p>
                      <p className="mt-1 text-sm text-slate-600">{g.who}</p>
                      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-500">You must be able to</p>
                      <ul className="mt-2 space-y-1.5">
                        {g.must.map((m) => (
                          <li key={m} className="flex gap-2 text-sm text-slate-700">
                            <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden /> {m}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        <b className="text-brand-900">System:</b> {g.system}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 5-1 explainer */}
          <section className="reveal mt-10 rounded-md bg-brand-900 p-6 text-white sm:p-8" aria-labelledby="five-one">
            <h2 id="five-one" className="text-2xl sm:text-3xl">What is a 5-1?</h2>
            <div className="mt-4 grid gap-6 text-white/85 md:grid-cols-2">
              <p>
                A 5-1 means your team has <b className="text-volt-400">one setter</b> and <b className="text-volt-400">five hitters</b>. The same setter takes the second
                touch in every rotation, so the offense always runs through one person.
              </p>
              <ul className="space-y-2 text-sm">
                <li><b className="text-white">Setter and opposite</b> line up across from each other in the rotation.</li>
                <li><b className="text-white">Two outsides</b> and <b className="text-white">two middles</b> also line up across from each other.</li>
                <li>When the setter is in the <b className="text-white">back row</b>, you have three front-row hitters. In the front row, you have two.</li>
                <li>Line up in your rotation spot for the serve, then <b className="text-white">switch to your position</b> once the ball is served.</li>
              </ul>
            </div>
          </section>

          {/* Game rules */}
          <section id="game-rules" className="scroll-mt-20 pt-12" aria-labelledby="rules-heading">
            <h2 id="rules-heading" className="text-brand-900">Game rules</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {GAME_RULES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="reveal flex gap-3 rounded-md border border-slate-200 bg-white p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-volt-400/25 text-brand-900">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{title}</p>
                    <p className="mt-1 text-sm text-slate-600">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Getting better */}
          <section id="improve" className="scroll-mt-20 pt-12" aria-labelledby="improve-heading">
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div>
                <h2 id="improve-heading" className="text-brand-900">Get better every week</h2>
                <p className="mt-2 max-w-2xl text-slate-600">
                  Drop-ins are the best place to improve, because you play with new people every time. Here&apos;s how to make the most of them.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {IMPROVE.map(({ icon: Icon, title, body }) => (
                    <div key={title} className="reveal rounded-md border border-slate-200 bg-white p-5">
                      <p className="flex items-center gap-2 font-semibold text-brand-900">
                        <Icon className="size-5 text-flame-600" aria-hidden /> {title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{body}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={siteConfig.youtubeUrl} target="_blank" rel="noreferrer" className={buttonClasses("primary", "lg")}>
                    <PlayCircle className="size-5" /> Watch game videos
                  </a>
                  <Link href="/#schedule" className={buttonClasses("volt", "lg")}>
                    Find a game <ArrowRight className="size-5" />
                  </Link>
                </div>
              </div>
              <div className="reveal mx-auto hidden aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-md shadow-xl ring-4 ring-volt-400 lg:block">
                <Photo name="jump-serve" />
              </div>
            </div>
          </section>
        </main>
      </PageSlide>
      <SiteFooter />
    </>
  );
}
