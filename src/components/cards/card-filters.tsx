"use client";

import { useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import type { CardBrief } from "@/types/card";

type Filterable = CardBrief & {
  rarity?: string;
  types?: string[];
};

interface CardFiltersProps<T extends Filterable> {
  cards: T[];
  render: (visible: T[]) => ReactNode;
}

export function CardFilters<T extends Filterable>({ cards, render }: CardFiltersProps<T>) {
  const [rarity, setRarity] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);

  const rarities = useMemo(
    () =>
      Array.from(
        new Set(
          cards.map((card) => card.rarity).filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    [cards],
  );

  const types = useMemo(
    () => Array.from(new Set(cards.flatMap((card) => card.types ?? []).filter(Boolean))).sort(),
    [cards],
  );

  const visible = useMemo(
    () =>
      cards.filter((card) => {
        if (rarity && card.rarity !== rarity) return false;
        if (type && !(card.types ?? []).includes(type)) return false;
        return true;
      }),
    [cards, rarity, type],
  );

  return (
    <div className="space-y-6">
      {(rarities.length > 0 || types.length > 0) && (
        <div className="space-y-3">
          {rarities.length > 0 && (
            <FilterRow label="Rarity">
              <FilterChip active={rarity === null} onClick={() => setRarity(null)}>
                All
              </FilterChip>
              {rarities.map((value) => (
                <FilterChip
                  key={value}
                  active={rarity === value}
                  onClick={() => setRarity(rarity === value ? null : value)}
                >
                  {value}
                </FilterChip>
              ))}
            </FilterRow>
          )}
          {types.length > 0 && (
            <FilterRow label="Type">
              <FilterChip active={type === null} onClick={() => setType(null)}>
                All
              </FilterChip>
              {types.map((value) => (
                <FilterChip
                  key={value}
                  active={type === value}
                  onClick={() => setType(type === value ? null : value)}
                >
                  {value}
                </FilterChip>
              ))}
            </FilterRow>
          )}
        </div>
      )}
      {render(visible)}
    </div>
  );
}

interface FilterRowProps {
  label: string;
  children: ReactNode;
}

function FilterRow({ label, children }: FilterRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground mr-1 text-xs font-semibold tracking-wider uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

interface FilterChipProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      className={cn("h-8 rounded-full text-xs", active && "shadow")}
    >
      {children}
    </Button>
  );
}
