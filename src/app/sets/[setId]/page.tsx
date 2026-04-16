import Link from "next/link";
import { notFound } from "next/navigation";

import { CardFilters } from "@/components/cards/card-filters";
import { CardGrid } from "@/components/cards/card-grid";

import { fetchSet } from "@/lib/api/tcgdex";
import { getLanguage } from "@/lib/language";

interface SetPageProps {
  params: Promise<{ setId: string }>;
}

export const revalidate = 21600;

export default async function SetPage({ params }: SetPageProps) {
  const { setId } = await params;
  const language = await getLanguage();

  let set;
  try {
    set = await fetchSet(language, setId);
  } catch {
    notFound();
  }

  const cards = set.cards ?? [];

  return (
    <section className="container mx-auto space-y-8 px-6 py-12">
      <header className="space-y-2">
        {set.serie && (
          <Link
            href={`/series/${set.serie.id}`}
            className="text-muted-foreground hover:text-foreground text-xs tracking-widest uppercase"
          >
            ← {set.serie.name}
          </Link>
        )}
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{set.name}</h1>
        <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {set.releaseDate && <span>Released {set.releaseDate}</span>}
          <span>
            {set.cardCount?.official ?? cards.length} card
            {(set.cardCount?.official ?? cards.length) > 1 ? "s" : ""}
          </span>
        </div>
      </header>
      <CardFilters
        cards={cards}
        render={(visible) => <CardGrid cards={visible} language={language} setId={setId} />}
      />
    </section>
  );
}
