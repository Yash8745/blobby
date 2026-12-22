import resourcesFile from "../../content/resources.json";
import productsFile from "../../content/products.json";
import siteFile from "../../content/site.json";

export type Resource = {
  kind: "talk" | "repo" | "tool" | "doc";
  title: string;
  url: string;
  source: string;
  why: string;
};

export type ReelResources = {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  postedOn: string;
  instagramUrl?: string;
  poster?: string;
  resources: Resource[];
  /** Product slug for the "Get free resources" button; all of them when unset. */
  product?: string;
};

export type ReelResourcesLink = ReelResources & { instagramUrl: string; hasOwnLink: boolean };

export type TierStatus = "free" | "live" | "soon";

export type Tier = {
  name: "Free" | "Full package";
  status: TierStatus;
  includes: string[];
  priceInr?: number;
  priceUsdHint?: number;
  /** Only with launchEndsOn: the price after the launch price ends. */
  regularPriceInr?: number;
  /** YYYY-MM-DD, last day of the launch price. */
  launchEndsOn?: string;
  buyUrl?: string;
  freeUrl?: string;
};

/** A muted clip made with the pack itself. */
export type Sample = { video: string; poster: string; alt: string };

/** What it is, in the free one, in the full package. */
export type CompareRow = [label: string, free: string | boolean, full: string | boolean];

export type Product = {
  slug: string;
  name: string;
  /** What you can do with it, as the page's headline. */
  headline: string;
  summary: string;
  cover: string;
  coverAlt: string;
  tiers: Tier[];
  /** Why the full package is worth having. */
  pitch?: string;
  samples?: Sample[];
  compare?: CompareRow[];
  notices: string[];
};

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const isHttps = (url: string) => url.startsWith("https://");

function duplicates(slugs: string[]): string[] {
  return slugs.filter((s, i) => slugs.indexOf(s) !== i);
}

function tierErrors(product: Product, tier: Tier, today: string): string[] {
  const at = `${product.slug} ${tier.name}`;
  const out: string[] = [];
  if (tier.status === "live") {
    if (tier.priceInr === undefined) out.push(`${at}: a live tier needs a price`);
    if (!tier.buyUrl) out.push(`${at}: a live tier needs a buyUrl`);
  }
  if (tier.status === "free" && !tier.freeUrl) out.push(`${at}: a free tier needs a freeUrl`);
  for (const url of [tier.buyUrl, tier.freeUrl]) {
    if (url && !isHttps(url) && !url.startsWith("/")) out.push(`${at}: ${url} is not https`);
  }
  if (tier.regularPriceInr !== undefined) {
    if (!tier.launchEndsOn) {
      out.push(`${at}: a regular price needs launchEndsOn, or it is a made-up reference price`);
    } else if (!ISO_DATE.test(tier.launchEndsOn)) {
      out.push(`${at}: launchEndsOn is badly formed: ${tier.launchEndsOn}`);
    } else if (tier.launchEndsOn < today) {
      out.push(`${at}: the launch price ended on ${tier.launchEndsOn}; show the regular price`);
    }
  }
  return out;
}

/** Every problem in the catalog, as messages naming the item. Empty means valid. */
export function validateCatalog(
  resources: ReelResources[],
  products: Product[],
  today: string,
): string[] {
  const out: string[] = [];
  for (const slug of duplicates(resources.map((r) => r.slug))) out.push(`duplicate reel slug: ${slug}`);
  for (const slug of duplicates(products.map((p) => p.slug))) out.push(`duplicate product slug: ${slug}`);
  const productSlugs = new Set(products.map((p) => p.slug));
  for (const reel of resources) {
    if (!ISO_DATE.test(reel.postedOn)) out.push(`${reel.slug}: postedOn is badly formed: ${reel.postedOn}`);
    if (reel.instagramUrl && !isHttps(reel.instagramUrl)) out.push(`${reel.slug}: instagramUrl is not https`);
    if (reel.product && !productSlugs.has(reel.product)) {
      out.push(`${reel.slug}: names a missing product: ${reel.product}`);
    }
    for (const r of reel.resources) {
      if (!isHttps(r.url)) out.push(`${reel.slug}: ${r.url} is not https`);
    }
  }
  for (const product of products) {
    if (!product.tiers.some((t) => t.name === "Free")) out.push(`${product.slug}: needs a Free tier`);
    for (const tier of product.tiers) out.push(...tierErrors(product, tier, today));
  }
  return out;
}

const today = () => new Date().toISOString().slice(0, 10);

function checked<T>(value: T): T {
  const errors = validateCatalog(
    resourcesFile as ReelResources[],
    productsFile as unknown as Product[],
    today(),
  );
  if (errors.length) throw new Error(`catalog is invalid:\n${errors.join("\n")}`);
  return value;
}

/** Newest first by postedOn; reels posted the same day keep file order (newest first). */
export function getResources(file: ReelResources[] = resourcesFile as ReelResources[]): ReelResourcesLink[] {
  const reels = checked(file);
  return [...reels]
    .sort((a, b) => (a.postedOn < b.postedOn ? 1 : a.postedOn > b.postedOn ? -1 : 0))
    .map((reel) => ({
      ...reel,
      instagramUrl: reel.instagramUrl || siteFile.instagramUrl,
      hasOwnLink: Boolean(reel.instagramUrl),
    }));
}

export function getResource(slug: string): ReelResourcesLink | undefined {
  return getResources().find((r) => r.slug === slug);
}

export function getProducts(): Product[] {
  return checked(productsFile as unknown as Product[]);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

/** Every pack has one; validateCatalog fails the build otherwise. */
export function freeTier(product: Product): Tier {
  return product.tiers.find((t) => t.name === "Free")!;
}

/** The paid package, once it is on sale. */
export function fullTier(product: Product): Tier | undefined {
  return product.tiers.find((t) => t.name === "Full package" && t.status === "live");
}

export const packPath = (slug: string) => `/resource/${slug}/`;
