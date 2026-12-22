import siteFile from "../../content/site.json";
import sponsorsFile from "../../content/sponsors.json";
import statsFile from "../../content/stats.json";

export type Site = {
  instagramUrl: string;
  handle: string;
  email: string;
  kitFormUrl: string;
  /** True once Kit's sign-up email links to /resource/welcome/, where the free files are. */
  freeByEmail: boolean;
  /** Delivery Worker origin; empty until checkout opens. */
  workerUrl?: string;
};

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
