import Link from "next/link";

import { fetchSeries } from "@/lib/api/tcgdex";
import { getLanguage } from "@/lib/language";

export const revalidate = 86400;

export default async function SeriesPage() {
  const language = await getLanguage();
  const series = await fetchSeries(language);

  return (
    <section className="container mx-auto space-y-8 px-6 py-12">
      <header className="space-y-2">
        <p className="font-display text-muted-foreground text-xs tracking-[0.4em] uppercase">
          Catalog
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Browse series</h1>
        <p className="text-muted-foreground max-w-2xl text-sm">
          Every Pokémon TCG series indexed by TCGdex. Dive into a series to see its sets and cards.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {series.map((serie) => (
          <li key={serie.id}>
            <Link
              href={`/series/${serie.id}`}
              className="bg-card hover:border-primary/40 border-border/60 flex h-full flex-col justify-between gap-4 rounded-xl border p-5 transition-colors"
            >
              <span className="font-display text-lg font-semibold">{serie.name}</span>
              <span className="text-muted-foreground text-xs tracking-widest uppercase">
                {serie.id}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
