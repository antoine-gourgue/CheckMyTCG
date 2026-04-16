# CLAUDE.md — CheckMyTCG

## Projet

**CheckMyTCG** est une web app de référence pour les collectionneurs Pokémon TCG.
Elle permet de consulter toutes les cartes (FR, EN, JA) de chaque série/set avec images recto/verso,
les produits scellés (ETB, display, tripack, blister, booster box…) en FR/EN/JA,
et de comparer les prix depuis eBay, Cardmarket et Vinted.

Repo GitHub : `checkmytcg`
Déploiement : Vercel
URL cible : `checkmytcg.vercel.app` (puis domaine custom)

---

## Stack technique

| Couche          | Techno                                               |
| --------------- | ---------------------------------------------------- |
| Framework       | Next.js 15+ (App Router, RSC, Server Actions)        |
| Langage         | TypeScript **strict** (`strict: true` dans tsconfig) |
| UI              | shadcn/ui + Tailwind CSS v4                          |
| State / Cache   | TanStack Query (React Query) v5                      |
| Validation      | Zod (runtime validation + inférence de types)        |
| Linting         | ESLint (flat config) + Prettier                      |
| Git hooks       | Husky + lint-staged                                  |
| Tests           | Vitest + @testing-library/react                      |
| Package manager | pnpm                                                 |
| Deploy          | Vercel                                               |
| CI/CD           | GitHub Actions                                       |

---

## Règles TypeScript strictes

- **INTERDIT** : `any`, `as any`, types implicites `any`, `@ts-ignore`, `@ts-expect-error`
- Toujours typer explicitement les paramètres de fonctions et les retours
- Utiliser `interface` pour les objets métier, `type` pour les unions/intersections/utilitaires
- Préférer `unknown` à `any` quand le type est inconnu, puis narrower avec des type guards
- Les réponses d'API doivent être validées avec Zod et inférées via `z.infer<typeof schema>`
- Pas de `!` (non-null assertion) sauf cas extrêmement justifié avec commentaire

```typescript
// ✅ BON
interface Card {
  id: string;
  name: string;
  image: string | null;
  hp: number | undefined;
}

const cardSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string().nullable(),
  hp: z.number().optional(),
});

type CardFromAPI = z.infer<typeof cardSchema>;

// ❌ MAUVAIS
const data: any = await fetch(...);
const card = data as Card;
```

---

## APIs — Sources de données

### 1. TCGdex API (source unique pour les cartes)

- **URL** : `https://api.tcgdex.net/v2/{lang}/...`
- **Auth** : Aucune (gratuit, open source, sans clé API)
- **Rate limit** : Pas de limite publiée, mais cacher côté serveur (ISR / cache)
- **Langues** : `en`, `fr`, `ja` + 10 autres
- **Données** : Cartes, sets, séries, images, raretés, types, attaques
- **Prix intégrés** : Cardmarket (EUR) + TCGPlayer (USD) directement dans l'objet carte
- **Images** : `https://assets.tcgdex.net/{lang}/{serie}/{set}/{localId}/high.webp`
- **SDK** : `@tcgdex/sdk` (TypeScript natif)

#### Endpoints clés

```
GET /v2/{lang}/series                    → Liste des séries
GET /v2/{lang}/series/{serieId}          → Détail série + sets
GET /v2/{lang}/sets                      → Liste des sets
GET /v2/{lang}/sets/{setId}              → Détail set + cartes
GET /v2/{lang}/cards/{cardId}            → Détail carte complet (avec prix)
GET /v2/{lang}/sets/{setId}/{localId}    → Carte par set + numéro local
```

#### Structure prix dans la réponse carte

```typescript
interface CardPricing {
  cardmarket?: {
    updated: string;
    unit: string; // "EUR"
    avg: number;
    low: number;
    trend: number;
    avg1: number; // 24h
    avg7: number; // 7 jours
    avg30: number; // 30 jours
    "avg-holo"?: number;
    "low-holo"?: number;
    "trend-holo"?: number;
  };
  tcgplayer?: {
    updated: string;
    unit: string; // "USD"
    normal?: { lowPrice: number; midPrice: number; highPrice: number; marketPrice: number };
    holofoil?: { lowPrice: number; midPrice: number; highPrice: number; marketPrice: number };
    "reverse-holofoil"?: {
      lowPrice: number;
      midPrice: number;
      highPrice: number;
      marketPrice: number;
    };
  };
}
```

### 2. eBay Browse API (listings actives)

- **URL** : `https://api.ebay.com/buy/browse/v1/item_summary/search`
- **Auth** : OAuth2 Client Credentials (gratuit, compte dev eBay requis)
- **Limites** : 5000 appels/jour (client credentials)
- **Usage** : Recherche de listings actives par mot-clé (nom carte + set)
- **Note** : PAS d'accès aux ventes passées (sold listings) sans partenariat eBay
- **Header requis** : `X-EBAY-C-MARKETPLACE-ID: EBAY_FR` (ou EBAY_US, EBAY_DE...)

#### Stratégie d'intégration eBay

```typescript
// API route interne Next.js : /api/prices/ebay
// 1. Construire la query : "{cardName} {setName} pokemon tcg"
// 2. Filtrer par catégorie eBay TCG (catId: 183454)
// 3. Retourner les 5-10 premiers résultats avec prix
// 4. Cacher 1h minimum (revalidate: 3600)
```

### 3. Cardmarket — via TCGdex

Les prix Cardmarket sont **déjà inclus** dans la réponse TCGdex (`pricing.cardmarket`).
Pas besoin d'API Cardmarket séparée. Les données incluent : avg, low, trend, avg1/7/30.

### 4. Vinted — Lien de recherche (pas d'API)

Vinted n'a pas d'API publique. Le scraping est fragile et potentiellement illégal.

**Approche retenue** : Générer un lien de recherche Vinted pré-rempli :

```typescript
function getVintedSearchUrl(cardName: string, lang: "fr" | "en"): string {
  const baseUrl = lang === "fr" ? "https://www.vinted.fr" : "https://www.vinted.com";
  const query = encodeURIComponent(`${cardName} pokemon tcg`);
  return `${baseUrl}/catalog?search_text=${query}`;
}
```

L'utilisateur clique → redirigé vers Vinted avec la recherche pré-remplie.

---

## Image des cartes — Recto / Verso

- **Recto** : Fourni par TCGdex via `card.image` + `/high.webp` ou `/low.png`
- **Verso** : Le dos des cartes est standard par langue :
  - EN/FR/DE/ES/IT : même dos international → `/public/card-backs/international.webp`
  - JA : dos japonais différent → `/public/card-backs/japanese.webp`
  - Stocker les 2 images de dos en statique dans `/public/card-backs/`

---

## Produits scellés (ETB, Display, Tripack…)

TCGdex ne couvre **pas** les sealed products directement.

**Approche retenue** :

1. Créer un fichier JSON local (`/src/data/sealed-products.json`) avec les produits par set
2. Données : nom (FR/EN/JA), type (etb/display/tripack/blister/booster-box/collection-box), image, contenu
3. Images : hébergées dans `/public/products/` ou liens vers images officielles pokemon.com
4. Prix : récupérés via eBay Browse API (même logique que les cartes)
5. À terme : migrer vers une API ou un CMS headless quand la data grandit

```typescript
interface SealedProduct {
  id: string;
  setId: string;
  type:
    | "etb"
    | "display"
    | "tripack"
    | "blister"
    | "booster-box"
    | "collection-box"
    | "tin"
    | "premium-collection";
  name: {
    en: string;
    fr: string;
    ja?: string;
  };
  image?: string;
  contents?: string[];
  releaseDate?: string;
}
```

---

## Architecture du projet

```
checkmytcg/
├── .github/
│   └── workflows/
│       └── ci.yml                  # Lint → Test → Build
├── .husky/
│   ├── pre-commit                  # lint-staged
│   └── commit-msg                  # commitlint (conventional commits)
├── public/
│   ├── card-backs/
│   │   ├── international.webp
│   │   └── japanese.webp
│   └── products/                   # Images sealed products
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (providers, fonts, metadata)
│   │   ├── page.tsx                # Landing page
│   │   ├── series/
│   │   │   └── page.tsx            # Browse toutes les séries
│   │   ├── sets/
│   │   │   └── [setId]/
│   │   │       ├── page.tsx        # Liste cartes du set
│   │   │       └── [cardId]/
│   │   │           └── page.tsx    # Détail carte + prix
│   │   ├── products/
│   │   │   └── [setId]/
│   │   │       └── page.tsx        # Produits scellés du set
│   │   ├── search/
│   │   │   └── page.tsx            # Recherche globale
│   │   └── api/
│   │       └── prices/
│   │           └── ebay/
│   │               └── route.ts    # Proxy eBay API
│   ├── components/
│   │   ├── ui/                     # shadcn/ui (ne pas modifier)
│   │   ├── cards/
│   │   │   ├── card-grid.tsx
│   │   │   ├── card-detail.tsx
│   │   │   ├── card-image.tsx      # Flip recto/verso
│   │   │   └── card-price-table.tsx
│   │   ├── products/
│   │   │   ├── product-grid.tsx
│   │   │   └── product-detail.tsx
│   │   ├── search/
│   │   │   └── search-bar.tsx
│   │   ├── layout/
│   │   │   ├── header.tsx
│   │   │   ├── footer.tsx
│   │   │   ├── sidebar.tsx
│   │   │   └── language-switcher.tsx
│   │   └── pricing/
│   │       ├── price-comparator.tsx
│   │       └── ebay-listings.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   ├── tcgdex.ts           # Client TCGdex (fetch + cache)
│   │   │   ├── ebay.ts             # Client eBay Browse API
│   │   │   └── vinted.ts           # Générateur de liens Vinted
│   │   ├── schemas/                # Zod schemas
│   │   │   ├── card.schema.ts
│   │   │   ├── set.schema.ts
│   │   │   ├── serie.schema.ts
│   │   │   └── price.schema.ts
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── types/
│   │   ├── card.ts
│   │   ├── set.ts
│   │   ├── serie.ts
│   │   ├── product.ts
│   │   ├── price.ts
│   │   └── language.ts
│   └── hooks/
│       ├── use-cards.ts
│       ├── use-sets.ts
│       ├── use-search.ts
│       └── use-prices.ts
├── .eslintrc.cjs
├── .prettierrc
├── commitlint.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── vitest.config.ts
├── lint-staged.config.mjs
└── package.json
```

---

## Conventions de code

### Nommage

- **Fichiers** : kebab-case (`card-detail.tsx`, `use-cards.ts`)
- **Composants** : PascalCase (`CardDetail`, `PriceComparator`)
- **Hooks** : camelCase avec préfixe `use` (`useCards`, `usePrices`)
- **Types/Interfaces** : PascalCase (`Card`, `SealedProduct`)
- **Constantes** : SCREAMING_SNAKE_CASE (`API_BASE_URL`, `DEFAULT_LANGUAGE`)
- **Schemas Zod** : camelCase avec suffixe `Schema` (`cardSchema`, `setSchema`)

### Imports

Ordre strict (configuré dans ESLint) :

1. React / Next.js
2. Librairies externes
3. `@/components`
4. `@/lib`
5. `@/hooks`
6. `@/types`
7. Imports relatifs
8. Styles

### Composants

- Toujours des **function components** (pas de `class`)
- Props typées via `interface` (pas `type` inline)
- Exports nommés (pas de `export default` sauf pour les pages Next.js)
- Séparer la logique (hooks) de la présentation (composants)

```typescript
// ✅ BON
interface CardGridProps {
  cards: CardBrief[];
  language: Language;
  onCardClick?: (cardId: string) => void;
}

export function CardGrid({ cards, language, onCardClick }: CardGridProps) {
  // ...
}
```

### Server Components vs Client Components

- Par défaut : **Server Components** (pas de `"use client"`)
- `"use client"` uniquement si le composant utilise : useState, useEffect, onClick, onChange, hooks custom client-side
- Les data fetching se font côté serveur (Server Components ou Server Actions)
- Les composants interactifs (search bar, language switcher, card flip) sont des Client Components

### API Routes (Route Handlers)

- Toutes dans `/src/app/api/`
- Valider les query params avec Zod
- Retourner des `NextResponse.json()` avec status codes appropriés
- Cacher les réponses avec `revalidate` ou `Cache-Control`

---

## UX/UI — Esprit Pokémon (sans copier)

### Direction artistique

L'UI doit évoquer l'**univers du collectionneur TCG** sans reproduire le branding Pokémon :

- **Coins arrondis** façon carte TCG sur les composants
- **Effets holographiques subtils** en CSS (gradient animé sur les cartes rares)
- **Flip animation** pour recto/verso des cartes
- **Grille type binder/classeur** pour afficher les cartes d'un set
- **Couleurs** : palette sombre type collection premium, accents dorés/argentés pour les raretés
- **Typographie** : fonte display distinctive (pas Inter/Roboto), fonte body lisible

### shadcn/ui

- Installer les composants nécessaires via CLI (`npx shadcn@latest add ...`)
- Customiser le thème dans `tailwind.config.ts` et `globals.css`
- Ne jamais modifier les fichiers dans `components/ui/` directement
- Wrapper les composants shadcn dans des composants métier si nécessaire

### Responsive

- Mobile-first
- Breakpoints Tailwind : sm (640), md (768), lg (1024), xl (1280)
- La grille de cartes s'adapte : 2 cols mobile → 3-4 cols tablette → 5-6 cols desktop
- Le comparateur de prix passe en stack vertical sur mobile

### Dark mode

- Supporté via `next-themes` + classe Tailwind `dark:`
- Toujours vérifier les deux thèmes visuellement

---

## Caching & Performance

### Stratégie de cache

| Donnée                                 | Méthode       | Revalidation |
| -------------------------------------- | ------------- | ------------ |
| Liste séries/sets                      | ISR (Next.js) | 24h          |
| Détail carte                           | ISR           | 6h           |
| Prix Cardmarket/TCGPlayer (via TCGdex) | ISR           | 6h           |
| Listings eBay                          | Route Handler | 1h           |
| Images cartes                          | CDN TCGdex    | Immutable    |

### Next.js fetch cache

```typescript
// Dans les Server Components
const data = await fetch(`https://api.tcgdex.net/v2/fr/cards/${id}`, {
  next: { revalidate: 21600 }, // 6h
});
```

### TanStack Query (côté client)

```typescript
// Pour les données interactives (recherche, prix eBay)
const { data } = useQuery({
  queryKey: ["ebay-prices", cardName],
  queryFn: () => fetchEbayPrices(cardName),
  staleTime: 1000 * 60 * 60, // 1h
  gcTime: 1000 * 60 * 60 * 24, // 24h
});
```

---

## Variables d'environnement

```env
# .env.local (pas dans le repo)
EBAY_CLIENT_ID=xxx
EBAY_CLIENT_SECRET=xxx
EBAY_ENVIRONMENT=PRODUCTION  # ou SANDBOX

# .env (committé, valeurs non sensibles)
NEXT_PUBLIC_TCGDEX_BASE_URL=https://api.tcgdex.net/v2
NEXT_PUBLIC_DEFAULT_LANGUAGE=fr
NEXT_PUBLIC_APP_NAME=CheckMyTCG
```

---

## Git & CI/CD

### Branches

- `main` : production (déploiement auto Vercel)
- `develop` : branche de développement
- `feature/*` : branches de feature
- `fix/*` : branches de fix

### Conventional Commits

Format : `type(scope): description`

Types : `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`

```
feat(cards): add card detail page with flip animation
fix(pricing): handle null cardmarket data
chore(deps): upgrade next to 15.x
```

### GitHub Actions CI

Déclenché sur : push `main`/`develop`, PR vers `main`/`develop`

Jobs :

1. **lint** : `pnpm lint`
2. **typecheck** : `pnpm tsc --noEmit`
3. **test** : `pnpm test`
4. **build** : `pnpm build`

---

## Phases de développement

### Phase 1 — Setup (fondations)

- [x] Init repo, Next.js, TypeScript strict, pnpm
- [x] shadcn/ui + Tailwind config + thème custom
- [x] Husky + lint-staged + commitlint
- [x] ESLint + Prettier config
- [x] GitHub Actions CI
- [x] Structure dossiers + types de base
- [x] Layout racine (header, footer, language switcher)

### Phase 2 — Catalogue cartes

- [ ] Client TCGdex (`/src/lib/api/tcgdex.ts`)
- [ ] Schemas Zod pour cartes, sets, séries
- [ ] Pages : séries → sets → cartes
- [ ] Composant CardImage avec flip recto/verso
- [ ] Switch langue FR/EN/JA
- [ ] Grille type binder avec filtres (rareté, type)

### Phase 3 — Produits scellés

- [ ] JSON data sealed products
- [ ] Pages produits par set
- [ ] Composants product-grid, product-detail

### Phase 4 — Prix

- [ ] API route eBay (`/api/prices/ebay`)
- [ ] Auth OAuth2 eBay
- [ ] Composant PriceComparator (Cardmarket + TCGPlayer + eBay)
- [ ] Liens Vinted pré-remplis
- [ ] Affichage prix sur page carte

### Phase 5 — Recherche & Polish

- [ ] Recherche globale (cartes + produits)
- [ ] SEO (metadata, OG tags, sitemap)
- [ ] Performance (Lighthouse 90+)
- [ ] Responsive final
- [ ] Dark mode

### Phase 6 — Production

- [ ] Domaine custom
- [ ] Analytics (Vercel Analytics ou Plausible)
- [ ] Error monitoring (Sentry)
- [ ] README.md complet

---

## Commandes utiles

```bash
pnpm dev              # Serveur de dev
pnpm build            # Build production
pnpm lint             # ESLint
pnpm lint:fix         # ESLint autofix
pnpm format           # Prettier
pnpm typecheck        # tsc --noEmit
pnpm test             # Vitest
pnpm test:watch       # Vitest watch mode
```
