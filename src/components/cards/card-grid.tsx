import Link from "next/link";

import { CardImage } from "@/components/cards/card-image";

import { cn } from "@/lib/utils";
import type { CardBrief } from "@/types/card";
import type { Language } from "@/types/language";

interface CardGridProps {
  cards: CardBrief[];
  language: Language;
  setId: string;
  className?: string;
}

export function CardGrid({ cards, language, setId, className }: CardGridProps) {
  if (cards.length === 0) {
    return (
      <p className="text-muted-foreground py-12 text-center text-sm">
        No cards match these filters.
      </p>
    );
  }

  return (
    <ul
      className={cn(
        "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
        className,
      )}
    >
      {cards.map((card) => (
        <li key={card.id} className="group relative">
          <Link
            href={`/sets/${setId}/${card.id}`}
            className="flex flex-col gap-2 rounded-xl p-2 transition-transform duration-300 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-none"
          >
            <CardImage
              name={card.name}
              image={card.image ?? null}
              language={language}
              interactive={false}
            />
            <div className="flex items-baseline justify-between gap-2 px-1">
              <span className="truncate text-sm font-medium">{card.name}</span>
              {card.localId !== undefined && (
                <span className="text-muted-foreground font-mono text-xs">#{card.localId}</span>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
