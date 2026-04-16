"use client";

import { useState } from "react";

import Image from "next/image";

import { CardBack } from "@/components/cards/card-back";

import { buildCardImageUrl } from "@/lib/api/tcgdex";
import { cn } from "@/lib/utils";
import type { Language } from "@/types/language";

interface CardImageProps {
  name: string;
  image: string | null;
  language: Language;
  priority?: boolean;
  className?: string;
  interactive?: boolean;
}

export function CardImage({
  name,
  image,
  language,
  priority = false,
  className,
  interactive = true,
}: CardImageProps) {
  const [flipped, setFlipped] = useState(false);
  const frontSrc = image ? buildCardImageUrl(image, "high") : null;

  return (
    <button
      type="button"
      aria-label={interactive ? `Flip ${name}` : name}
      disabled={!interactive}
      onClick={() => setFlipped((prev) => !prev)}
      className={cn(
        "group relative aspect-[734/1024] w-full [perspective:1400px] focus-visible:outline-none",
        interactive && "cursor-pointer",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-full w-full transition-transform duration-700 ease-out [transform-style:preserve-3d]",
          flipped && "[transform:rotateY(180deg)]",
        )}
      >
        <div className="absolute inset-0 [backface-visibility:hidden]">
          {frontSrc ? (
            <Image
              src={frontSrc}
              alt={name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 18vw, (min-width: 768px) 25vw, 45vw"
              className="rounded-[5%] object-contain drop-shadow-xl"
            />
          ) : (
            <CardBack language={language} />
          )}
        </div>
        <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
          <CardBack language={language} />
        </div>
      </div>
    </button>
  );
}
