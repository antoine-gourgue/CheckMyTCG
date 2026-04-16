import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="container mx-auto flex flex-col items-center gap-6 px-6 py-24 text-center">
      <p className="font-display text-muted-foreground text-sm tracking-[0.4em] uppercase">404</p>
      <h1 className="font-display text-3xl font-bold sm:text-5xl">Card not found</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        This page or resource does not exist, or it might have moved. Jump back to the catalog.
      </p>
      <Button asChild>
        <Link href="/series">Browse series</Link>
      </Button>
    </section>
  );
}
