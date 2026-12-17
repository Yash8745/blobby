// Usage: node scripts/make-media.mjs <input.mp4> <slug> [poster seconds, default 0.5]
// Writes public/reels/<slug>/{preview.mp4,poster.jpg,full.mp4}. Needs ffmpeg on PATH.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "./media-args.mjs";

const { input, slug, posterAt } = parseArgs(process.argv.slice(2));
if (!existsSync(input)) throw new Error(`no such input: ${input}`);

const outDir = join(fileURLToPath(new URL("../public/reels/", import.meta.url)), slug);
mkdirSync(outDir, { recursive: true });

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: "inherit",
  });
}

const h264 = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p"];
const clean = ["-map_metadata", "-1", "-movflags", "+faststart"];

/** Encode, raising the CRF until the file fits under maxBytes. */
function fit(name, maxBytes, before, after) {
  const out = join(outDir, name);
  for (let crf = 23; crf <= 39; crf += 2) {
    ffmpeg([...before, "-i", input, ...after, ...h264, "-crf", String(crf), ...clean, out]);
    const { size } = statSync(out);
    if (size <= maxBytes) {
      console.log(`${slug}/${name}: ${size} bytes at CRF ${crf}`);
      return;
    }
  }
  rmSync(out);
  throw new Error(`${slug}/${name} does not fit in ${maxBytes} bytes at CRF 39`);
}

fit("preview.mp4", 1_500_000, ["-t", "6"], ["-vf", "scale=540:-2,fps=30", "-an"]);
fit("full.mp4", 8_000_000, [], ["-vf", "scale=720:-2", "-c:a", "aac", "-b:a", "128k"]);

const poster = join(outDir, "poster.jpg");
rmSync(poster, { force: true });
ffmpeg(["-ss", String(posterAt), "-i", input, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4", poster]);
// ffmpeg exits 0 without writing a frame when the time is past the end.
console.log(`${slug}/poster.jpg: ${statSync(poster).size} bytes`);
