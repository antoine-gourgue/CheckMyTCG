import Link from "next/link";
import { notFound } from "next/navigation";

import { fetchSerie } from "@/lib/api/tcgdex";
import { getLanguage } from "@/lib/language";

interface SeriePageProps {
  params: Promise<{ serieId: string }>;
}

export const revalidate = 86400;

export default async function SeriePage({ params }: SeriePageProps) {
  const { serieId } = await params;
  const language = await getLanguage();

  let serie;
  try {
    serie = await fetchSerie(language, serieId);
  } catch {
    notFound();
  }

  const sets = serie.sets ?? [];

  return (
    <section className="container mx-auto space-y-8 px-6 py-12">
      <header className="space-y-2">
        <Link
          href="/series"
          className="text-muted-foreground hover:text-foreground text-xs tracking-widest uppercase"
        >
          ← All series
        </Link>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{serie.name}</h1>
        <p className="text-muted-foreground text-sm">
          {sets.length} set{sets.length > 1 ? "s" : ""}
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sets.map((set) => (
          <li key={set.id}>
            <Link
              href={`/sets/${set.id}`}
              className="bg-card hover:border-primary/40 border-border/60 flex h-full flex-col gap-3 rounded-xl border p-5 transition-colors"
            >
              <span className="font-display text-base font-semibold">{set.name}</span>
              <span className="text-muted-foreground text-xs">
                {set.cardCount?.official ?? set.cardCount?.total ?? "?"} cards
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
