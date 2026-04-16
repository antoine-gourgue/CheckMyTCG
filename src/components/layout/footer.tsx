import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-border/60 bg-background/50 border-t">
      <div className="text-muted-foreground container mx-auto flex flex-col items-center justify-between gap-2 px-6 py-8 text-xs sm:flex-row">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. Card data provided by TCGdex. Pokémon and its
          trademarks belong to their respective owners.
        </p>
        <p>Built for collectors.</p>
      </div>
    </footer>
  );
}
