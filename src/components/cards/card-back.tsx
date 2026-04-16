import { cn } from "@/lib/utils";
import type { Language } from "@/types/language";

interface CardBackProps {
  language: Language;
  className?: string;
}

export function CardBack({ language, className }: CardBackProps) {
  const label = language === "ja" ? "ポケモン" : "Pokémon TCG";
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden rounded-[5%] border border-white/10 bg-gradient-to-br from-[#1a2a6c] via-[#b21f1f] to-[#fdbb2d]",
        className,
      )}
    >
      <div className="holo-shine absolute inset-0" />
      <div className="relative flex h-[55%] w-[55%] items-center justify-center rounded-full bg-black/40 ring-4 ring-white/15 backdrop-blur-sm">
        <span className="font-display text-lg font-bold tracking-widest text-white/90 uppercase drop-shadow">
          {label}
        </span>
      </div>
    </div>
  );
}
