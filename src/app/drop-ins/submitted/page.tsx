import Link from "next/link";
import { CalendarPlus, Inbox, ShieldCheck } from "lucide-react";
import { Photo } from "@/components/photo";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { buttonClasses } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { formatDate, formatTimeRange } from "@/lib/format";
import { getPublicSession } from "@/lib/sessions";

export const metadata = { title: "Application Submitted" };

// Brand-colour confetti, positions fixed so the server and browser draw the same thing.
const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  x: `${((i * 53) % 40) - 20}vw`,
  r: `${360 + ((i * 97) % 360)}deg`,
  delay: (i % 7) * 70,
  color: ["#f0e448", "#e48430", "#306cb4", "#ffffff"][i % 4],
  wide: i % 3 === 0,
}));

export default async function SubmittedPage({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  const { session: sessionId } = await searchParams;
  const session = sessionId ? await getPublicSession(sessionId) : null;

  return (
    <>
      <SiteHeader />
      {/* Plays once on arrival. Reduced-motion users get the end state (nothing) straight away. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-16 z-20 h-0 overflow-visible">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="absolute top-0 block rounded-[1px]"
            style={
              {
                left: `${c.left}%`,
                width: c.wide ? 10 : 6,
                height: c.wide ? 6 : 12,
                background: c.color,
                opacity: 0,
                animation: `confetti 1.8s cubic-bezier(0.2, 0.6, 0.3, 1) ${c.delay}ms both`,
                "--x": c.x,
                "--r": c.r,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <main className="mx-auto grid max-w-4xl items-center gap-10 px-4 py-12 md:grid-cols-[1fr_280px]">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <div className="grid size-20 place-items-center rounded-full bg-emerald-50">
            <svg viewBox="0 0 24 24" className="size-11 text-emerald-600" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="10" strokeOpacity={0.25} />
              <path d="M7 12.5l3.2 3.2L17 9" style={{ strokeDasharray: 48, animation: "draw 600ms ease-out 200ms both" }} />
            </svg>
          </div>
          <h1 className="rise-in mt-6 text-brand-900">You&apos;re on the list.</h1>
          <p className="rise-in mt-2 inline-flex items-center gap-2 rounded-md bg-volt-400/25 px-3 py-1 text-sm font-semibold text-amber-800 [--d:120ms]">
            Pending {siteConfig.hostName}&apos;s review
          </p>
          <p className="rise-in mt-5 text-slate-600 [--d:200ms]">
            You&apos;ll get an email once your spot and payment are verified. It includes the court, the location and the amount you paid.
          </p>

          {session && (
            <div className="rise-in mt-6 w-full rounded-md border border-slate-200 bg-white p-4 text-left [--d:280ms]">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Your game</p>
              <p className="mt-1 font-semibold text-brand-900">
                {formatDate(session.starts_at, { weekday: "long", month: "long" })} · {formatTimeRange(session.starts_at, session.ends_at)}
              </p>
              <p className="text-sm text-slate-600">{session.venue_name}</p>
              <a href={`/drop-ins/${session.id}/calendar`} className={buttonClasses("outline", "md", "mt-3 w-full sm:w-auto")}>
                <CalendarPlus className="size-4" /> Add to calendar
              </a>
            </div>
          )}

          <ul className="mt-6 w-full space-y-3 text-left text-sm">
            <li className="flex gap-3 rounded-md border border-slate-200 bg-white p-4">
              <Inbox className="size-5 shrink-0 text-brand-700" />
              <span>We just sent a &quot;received&quot; email. Check spam or promotions if you don&apos;t see it.</span>
            </li>
            <li className="flex gap-3 rounded-md border border-slate-200 bg-white p-4">
              <ShieldCheck className="size-5 shrink-0 text-brand-700" />
              <span>Your screenshot is stored privately and only the Kinetix host can see it.</span>
            </li>
          </ul>

          <div className="mt-8 flex w-full flex-wrap justify-center gap-3 md:justify-start">
            <Link href="/#schedule" transitionTypes={["nav-back"]} className={buttonClasses("outline", "lg")}>
              Back to schedule
            </Link>
            {siteConfig.instagramUrl && (
              <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className={buttonClasses("primary", "lg")}>
                Follow on Instagram
              </a>
            )}
          </div>
        </div>

        <div className="photo-in mx-auto hidden aspect-[2/3] w-full max-w-[280px] overflow-hidden rounded-md shadow-2xl ring-4 ring-volt-400 md:block [--d:200ms]">
          <Photo name="attack-21" decorative />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
