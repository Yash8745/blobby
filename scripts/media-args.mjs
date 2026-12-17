export const USAGE = "usage: node scripts/make-media.mjs <input.mp4> <slug> [poster seconds]";

/** @param {string[]} args */
export function parseArgs([input, slug, poster = "0.5"]) {
  if (!input || !/^[a-z0-9-]+$/.test(slug ?? "") || !/^\d+(\.\d+)?$/.test(poster)) {
    throw new Error(USAGE);
  }
  return { input, slug, posterAt: Number(poster) };
}
