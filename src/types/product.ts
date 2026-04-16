export type SealedProductType =
  | "etb"
  | "display"
  | "tripack"
  | "blister"
  | "booster-box"
  | "collection-box"
  | "tin"
  | "premium-collection";

export interface SealedProductName {
  en: string;
  fr: string;
  ja?: string;
}

export interface SealedProduct {
  id: string;
  setId: string;
  type: SealedProductType;
  name: SealedProductName;
  image?: string;
  contents?: string[];
  releaseDate?: string;
}
