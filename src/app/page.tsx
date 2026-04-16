import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="container mx-auto flex flex-col items-center gap-10 px-6 py-24 text-center">
      <div className="space-y-4">
        <p className="font-display text-muted-foreground text-sm tracking-[0.4em] uppercase">
          Pokémon TCG collector hub
        </p>
        <h1 className="font-display text-4xl leading-tight font-bold sm:text-6xl">
          Every card. Every set. Every price.
        </h1>
        <p className="text-muted-foreground mx-auto max-w-2xl text-lg">
          Explore the full Pokémon TCG catalog in French, English and Japanese. Flip cards, browse
          sealed products and compare live prices from Cardmarket, TCGPlayer, eBay and Vinted.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/series">Browse series</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/search">Search a card</Link>
        </Button>
      </div>
    </section>
  );
}
