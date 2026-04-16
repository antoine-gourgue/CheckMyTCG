import Link from "next/link";
import { notFound } from "next/navigation";

import { CardImage } from "@/components/cards/card-image";

import { fetchCard } from "@/lib/api/tcgdex";
import { getLanguage } from "@/lib/language";

interface CardPageProps {
  params: Promise<{ setId: string; cardId: string }>;
}

export const revalidate = 21600;

export default async function CardPage({ params }: CardPageProps) {
  const { setId, cardId } = await params;
  const language = await getLanguage();

  let card;
  try {
    card = await fetchCard(language, cardId);
  } catch {
    notFound();
  }

  return (
    <section className="container mx-auto grid gap-10 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="mx-auto w-full max-w-md">
        <CardImage name={card.name} image={card.image ?? null} language={language} priority />
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          {card.set && (
            <Link
              href={`/sets/${card.set.id}`}
              className="text-muted-foreground hover:text-foreground text-xs tracking-widest uppercase"
            >
              ← {card.set.name}
            </Link>
          )}
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{card.name}</h1>
          <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {card.rarity && <span>{card.rarity}</span>}
            {card.localId !== undefined && <span className="font-mono">#{card.localId}</span>}
            {card.category && <span>{card.category}</span>}
          </div>
        </div>
        <dl className="bg-card border-border/60 grid grid-cols-2 gap-4 rounded-xl border p-5 text-sm sm:grid-cols-3">
          {card.hp !== undefined && <Fact label="HP" value={String(card.hp)} />}
          {card.stage && <Fact label="Stage" value={card.stage} />}
          {card.illustrator && <Fact label="Illustrator" value={card.illustrator} />}
          {card.types && card.types.length > 0 && (
            <Fact label="Types" value={card.types.join(", ")} />
          )}
          {card.suffix && <Fact label="Suffix" value={card.suffix} />}
        </dl>
        <p className="text-muted-foreground text-xs">
          Price comparator (Cardmarket, TCGPlayer, eBay, Vinted) ships in a later phase.
        </p>
        <Link
          href={`/sets/${setId}`}
          className="text-muted-foreground hover:text-foreground inline-flex text-xs tracking-widest uppercase"
        >
          Back to set →
        </Link>
      </div>
    </section>
  );
}

interface FactProps {
  label: string;
  value: string;
}

function Fact({ label, value }: FactProps) {
  return (
    <div className="space-y-1">
      <dt className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
        {label}
      </dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
