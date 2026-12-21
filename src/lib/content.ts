import reelsFile from "../../content/reels.json";
import siteFile from "../../content/site.json";
import sponsorsFile from "../../content/sponsors.json";
import statsFile from "../../content/stats.json";

export type Site = {
  instagramUrl: string;
  handle: string;
  email: string;
  kitFormUrl: string;
  /** Delivery Worker origin; empty until checkout opens. */
  workerUrl?: string;
};

export type Reel = {
  slug: string;
  title: string;
  /** e.g. "Dec 2026" */
  month: string;
  /** Outlet name */
  source: string;
  preview: string;
  poster: string;
  full: string;
  instagramUrl?: string;
};

/** A reel with a link to follow: its own post, or else the profile. */
export type ReelLink = Reel & { instagramUrl: string; hasOwnLink: boolean };

export type Stat = {
  label: string;
  value: string;
  /** YYYY-MM-DD */
  asOf: string;
};

export type StatsFile = {
  minFollowersToShow: number;
  followers: number;
  items: Stat[];
};

export type Format = {
  name: string;
  what: string;
  /** "from $X", "on request" or "coming soon" */
  price: string;
};

export function getSite(site: Site = siteFile): Site & { newsletterOpen: boolean } {
  return { ...site, newsletterOpen: site.kitFormUrl !== "" };
}

/** File order is display order: keep reels.json newest first. */
export function getReels(
  reels: Reel[] = reelsFile,
  profileUrl: string = siteFile.instagramUrl,
): ReelLink[] {
  return reels.map((reel) => ({
    ...reel,
    instagramUrl: reel.instagramUrl || profileUrl,
    hasOwnLink: Boolean(reel.instagramUrl),
  }));
}

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function getStats(stats: StatsFile = statsFile): { show: boolean; items: Stat[] } {
  for (const item of stats.items) {
    if (!item.asOf) throw new Error(`stat ${item.label} has no asOf date`);
    if (!ISO_DATE.test(item.asOf)) {
      throw new Error(`stat ${item.label} has a badly formed asOf date: ${item.asOf}`);
    }
  }
  return { show: stats.followers >= stats.minFollowersToShow, items: stats.items };
}

export function getFormats(formats: Format[] = sponsorsFile): Format[] {
  return formats;
}
