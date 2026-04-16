import { z } from "zod";

const cardmarketPricingSchema = z
  .object({
    updated: z.string(),
    unit: z.string(),
    avg: z.number().optional(),
    low: z.number().optional(),
    trend: z.number().optional(),
    avg1: z.number().optional(),
    avg7: z.number().optional(),
    avg30: z.number().optional(),
    "avg-holo": z.number().optional(),
    "low-holo": z.number().optional(),
    "trend-holo": z.number().optional(),
  })
  .partial({ updated: true, unit: true });

const tcgplayerVariantSchema = z.object({
  lowPrice: z.number().optional(),
  midPrice: z.number().optional(),
  highPrice: z.number().optional(),
  marketPrice: z.number().optional(),
});

const tcgplayerPricingSchema = z
  .object({
    updated: z.string(),
    unit: z.string(),
    normal: tcgplayerVariantSchema.optional(),
    holofoil: tcgplayerVariantSchema.optional(),
    "reverse-holofoil": tcgplayerVariantSchema.optional(),
  })
  .partial({ updated: true, unit: true });

export const cardPricingSchema = z.object({
  cardmarket: cardmarketPricingSchema.optional(),
  tcgplayer: tcgplayerPricingSchema.optional(),
});

export const ebayListingSchema = z.object({
  itemId: z.string(),
  title: z.string(),
  price: z.object({ value: z.number(), currency: z.string() }),
  condition: z.string().optional(),
  url: z.string().url(),
  imageUrl: z.string().url().optional(),
  seller: z.string().optional(),
  location: z.string().optional(),
});
