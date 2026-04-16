import type { cardPricingSchema } from "@/lib/schemas/price.schema";

import type { z } from "zod";

export type CardPricing = z.infer<typeof cardPricingSchema>;

export interface EbayListing {
  itemId: string;
  title: string;
  price: {
    value: number;
    currency: string;
  };
  condition?: string;
  url: string;
  imageUrl?: string;
  seller?: string;
  location?: string;
}
