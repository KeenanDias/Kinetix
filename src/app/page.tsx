import Link from "next/link";
import { ArrowDown, ArrowRight, BadgeCheck, CreditCard, Smartphone } from "lucide-react";
import { LiveRefresh } from "@/components/live-refresh";
import { PageSlide } from "@/components/page-slide";
import { Photo } from "@/components/photo";
import { PhotoStrip } from "@/components/photo-strip";
import { ScheduleList } from "@/components/schedule-list";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { StickyBookBar } from "@/components/sticky-book-bar";
import { formatDate, formatTime, spotsLeft } from "@/lib/format";
import { getUpcomingSessions } from "@/lib/sessions";

// Rendered on each visit (one small Supabase query) so spots left are always current.
// Cloudflare hosting has no free page cache that could rebuild this every few seconds.
export const dynamic = "force-dynamic";

const STEPS = [
  { icon: Smartphone, title: "Pick a game", body: "Choose a night and fill in your details. Bring friends in the same sign-up." },
  { icon: CreditCard, title: "Send an e-Transfer", body: "Pay by Interac e-Transfer and upload the screenshot. No account needed." },
  { icon: BadgeCheck, title: "Get your court", body: "Once your payment is checked, you get an email with the court and arrival info." },
];

export default async function HomePage() {
  const sessions = await getUpcomingSessions();
  const next = sessions.find((s) => spotsLeft(s) > 0 && new Date(s.starts_at) > new Date());
  const nextLine = next ? `${formatDate(next.starts_at)} · ${formatTime(next.starts_at)} · ${next.venue_name}` : null;
  const nextLeft = next ? spotsLeft(next) : 0;

  return (
    <>
      <SiteHeader />
      <PageSlide>
        {/* Hero: full-screen photo on phones, text beside two framed photos on desktop. */}
        <section id="hero" className="relative overflow-hidden border-b-4 border-volt-400 bg-brand-950 text-white">
          {/* Phones: the action fills the top of the screen and fades into navy behind the text. */}
          <div className="absolute inset-x-0 top-0 h-[62%] lg:hidden">
            <Photo name="block-pakmen" priority className="photo-in" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
          </div>

          {/* Desktop: two game photos fill the background and fade into each other, kept dark behind the text. */}
          <div className="absolute inset-0 hidden lg:block" aria-hidden>
            <div className="photo-in absolute inset-y-0 left-0 w-[62%] opacity-40 [mask-image:linear-gradient(to_right,black_45%,transparent)]">
              <Photo name="spike-pakmen" decorative />
            </div>
            <div className="photo-in absolute inset-y-0 right-0 w-[62%] opacity-40 [mask-image:linear-gradient(to_left,black_45%,transparent)] [--d:200ms]">
              <Photo name="attack-21" decorative />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-950/70 to-brand-950/50" />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-brand-950 to-transparent" />
          </div>

          <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 lg:grid-cols-[1.15fr_1fr] lg:items-center">
            <div className="flex min-h-[calc(100svh-4rem)] flex-col justify-end pb-10 pt-28 lg:min-h-0 lg:py-24">
              <p className="rise-in inline-flex w-fit items-center gap-2 rounded-md border border-white/15 bg-brand-900/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-volt-300 backdrop-blur-sm">
                Indoor volleyball · Drop-ins
              </p>
              <h1 className="mt-4 max-w-xl text-[2.9rem] sm:text-[4rem] lg:text-[4.25rem]">
                <span className="rise-in block [--d:120ms]">Find a game.</span>
                <span className="rise-in block [--d:260ms]">
                  <span className="relative inline-block text-volt-400">
                    Lock your spot.
                    <span aria-hidden className="wipe-in absolute -bottom-1 left-0 h-1.5 w-full rounded-sm bg-flame-500 [--d:700ms]" />
                  </span>
                </span>
              </h1>
              <p className="rise-in mt-5 max-w-md text-lg text-white/85 [--d:400ms]">
                Competitive, well-run drop-in sessions. Pick a night, send an e-Transfer, and get a confirmation with your court.
              </p>

              <div className="rise-in mt-7 flex flex-wrap items-center gap-3 [--d:520ms]">
                <Link href="#schedule" className="inline-flex h-12 items-center gap-2 rounded-md bg-volt-400 px-6 font-bold text-brand-950 transition hover:bg-volt-300 active:scale-[0.98]">
                  See upcoming sessions <ArrowDown className="size-5" />
                </Link>
              </div>

              {next && nextLine && (
                <Link
                  href={`/drop-ins/${next.id}/register`}
                  transitionTypes={["nav-forward"]}
                  className="rise-in group mt-6 flex w-fit max-w-full items-center gap-3 rounded-md border-l-4 border-flame-500 bg-white px-4 py-3 text-brand-900 shadow-xl transition hover:-translate-y-0.5 active:scale-[0.98] [--d:640ms]"
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-extrabold uppercase tracking-widest text-flame-600">
                      Next game{nextLeft <= 3 ? ` · only ${nextLeft} left` : ""}
                    </span>
                    <span className="block truncate text-sm font-bold">{nextLine}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </div>

            {/* Desktop photos */}
            <div className="relative hidden h-[540px] lg:block" aria-hidden>
              <div className="photo-in absolute right-0 top-6 h-[480px] w-[78%] overflow-hidden rounded-md shadow-2xl ring-4 ring-volt-400 [--d:150ms]">
                <Photo name="spike-nation" priority decorative />
              </div>
              <div className="photo-in absolute bottom-0 left-0 h-[300px] w-[46%] overflow-hidden rounded-md shadow-2xl ring-4 ring-white [--d:450ms]">
                <Photo name="jump-serve" decorative />
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-7xl px-4 pt-12" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="sr-only">How it works</h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="reveal flex gap-4 rounded-md border border-slate-200 bg-white p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-900 font-display text-lg font-extrabold text-volt-400">
                  {i + 1}
                </span>
                <div>
                  <p className="flex items-center gap-1.5 font-bold text-brand-900">
                    <Icon className="size-4 text-brand-500" aria-hidden /> {title}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <main id="schedule" className="mx-auto max-w-7xl scroll-mt-16 px-4 pt-14">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 className="text-brand-900">Upcoming drop-ins</h2>
            <Link href="/rules" className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 underline-offset-4 hover:underline">
              Not sure which level fits you? Read the skill guide <ArrowRight className="size-4" />
            </Link>
          </div>
          <ScheduleList sessions={sessions} />
        </main>

        <PhotoStrip />
      </PageSlide>
      <SiteFooter />
      {next && nextLine && (
        <>
          <div className="h-20 lg:hidden" aria-hidden />
          <StickyBookBar
            href={`/drop-ins/${next.id}/register`}
            label={nextLeft <= 3 ? `Next game · only ${nextLeft} left` : "Next game"}
            detail={nextLine}
          />
        </>
      )}
      <LiveRefresh everyMs={20_000} />
    </>
  );
}
