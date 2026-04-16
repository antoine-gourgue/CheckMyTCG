import Link from "next/link";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/lib/constants";

export function Header() {
  return (
    <header className="border-border/60 bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-bold tracking-wide">{APP_NAME}</span>
        </Link>
        <nav className="text-muted-foreground hidden items-center gap-6 text-sm md:flex">
          <Link href="/series" className="hover:text-foreground transition-colors">
            Series
          </Link>
          <Link href="/search" className="hover:text-foreground transition-colors">
            Search
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/series">Browse</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
