import { siteConfig } from "@/lib/config";
import { GALLERY } from "@/lib/photos";
import { Photo } from "./photo";

/** "From the court": swipeable row of drop-in photos on phones, a 3 or 6 column grid on bigger screens. */
export function PhotoStrip() {
  const handle = siteConfig.instagramUrl.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16" aria-labelledby="from-the-court">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="from-the-court" className="text-brand-900">From the court</h2>
          <p className="mt-1 text-slate-600">Real games, real players. You could be in the next one.</p>
        </div>
        {siteConfig.instagramUrl && (
          <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand-700 underline-offset-4 hover:underline">
            More on Instagram{handle ? ` @${handle}` : ""} →
          </a>
        )}
      </div>
      <ul className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {GALLERY.map((name) => (
          <li key={name} className="reveal w-[62%] shrink-0 snap-start sm:w-auto">
            <div className="aspect-[2/3] overflow-hidden rounded-md bg-brand-900">
              <Photo name={name} className="transition-transform duration-500 hover:scale-105" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
