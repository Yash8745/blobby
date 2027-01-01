// Puts a reel's page at the top of content/resources.json, or updates it in place when the slug exists,
// copies its cover and keeps the slug lists in the unit tests in step.
// Usage: node scripts/add-reel.mjs <page.json> [--cover file.jpg]

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const CONTENT = "content/resources.json";
const CATALOG_TEST = "tests/unit/catalog.test.ts";
const PAGE_TEST = "tests/unit/resources-page.test.tsx";
const HOME_TEST = "tests/unit/newsletter.test.tsx";
const KINDS = ["talk", "repo", "tool", "doc"];

function need(ok, message) {
  if (!ok) throw new Error(message);
}

function validate(page) {
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.slug ?? ""), "slug: lower-case letters, digits and hyphens");
  need(typeof page.title === "string" && page.title, "title is missing");
  need(/^\d{4}-\d{2}-\d{2}$/.test(page.postedOn ?? ""), "postedOn: YYYY-MM-DD");
  need(Array.isArray(page.resources) && page.resources.length > 0, "resources: at least one");
  for (const r of page.resources) {
    need(KINDS.includes(r.kind), `resource kind must be one of ${KINDS.join(", ")}: ${r.kind}`);
    for (const key of ["title", "url", "source", "why"]) need(typeof r[key] === "string" && r[key], `a resource has no ${key}`);
    need(r.url.startsWith("https://"), `not https: ${r.url}`);
  }
}

/** One reel in the file's layout: one resource per line. */
function block(reel, eol) {
  const field = (key) => `    "${key}": ${JSON.stringify(reel[key])}`;
  const line = (r) =>
    `      { ${["kind", "title", "url", "source", "why"].map((k) => `"${k}": ${JSON.stringify(r[k])}`).join(", ")} }`;
  const parts = ["slug", "title", "postedOn", "instagramUrl", "poster"].filter((k) => reel[k] !== undefined).map(field);
  parts.push(`    "resources": [${eol}${reel.resources.map(line).join(`,${eol}`)}${eol}    ]`);
  if (reel.product !== undefined) parts.push(field("product"));
  return `  {${eol}${parts.join(`,${eol}`)}${eol}  }`;
}

/** The catalog text with this reel written in; every other entry keeps its bytes. */
function writeReel(text, reel) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const at = text.indexOf(`"slug": ${JSON.stringify(reel.slug)}`);
  if (at === -1) {
    const open = text.indexOf("[") + 1;
    const rest = text.slice(open).replace(/^\r?\n/, "");
    return `[${eol}${block(reel, eol)}${rest.trimStart().startsWith("]") ? eol : `,${eol}`}${rest.trimStart().startsWith("]") ? rest.trimStart() : rest}`;
  }
  const start = text.lastIndexOf(`${eol}  {`, at) + eol.length;
  const end = text.indexOf(`${eol}  }`, at) + eol.length + "  }".length;
  return text.slice(0, start) + block(reel, eol) + text.slice(end);
}

/** Move or add one quoted item in a test's list, just before the item that follows it on the site. */
function placeInList(text, marker, items, index, file) {
  const from = text.indexOf(marker);
  need(from !== -1, `${file}: slug list not found`);
  const open = text.indexOf("[", from + marker.length - 1);
  const close = text.indexOf("]", open);
  const item = JSON.stringify(items[index]);
  let list = text.slice(open + 1, close);
  if (list.includes(item)) {
    const now = list.match(/"[^"]*"/g);
    if (now.indexOf(item) === index) return text;
    list = list.includes(`${item},`) ? list.replace(new RegExp(`${item},\\s*`), "") : list.replace(new RegExp(`,\\s*${item}`), "");
  }
  const next = items[index + 1] === undefined ? null : JSON.stringify(items[index + 1]);
  if (next && list.includes(next)) list = list.replace(next, () => `${item}, ${next}`);
  else list = list.replace(/\s*$/, (space) => `, ${item}${space}`);
  return text.slice(0, open + 1) + list + text.slice(close);
}

/** The home page shows the three newest reels. */
function writeNewest(text, slugs) {
  const three = /(?:[ \t]*"\/blobby\/r\/[^"\n]+\/",\r?\n){3}/;
  need(three.test(text), `${HOME_TEST}: the three newest links were not found`);
  return text.replace(three, (found) => {
    const eol = found.includes("\r\n") ? "\r\n" : "\n";
    const indent = /^[ \t]*/.exec(found)[0];
    return slugs.slice(0, 3).map((s) => `${indent}"/blobby/r/${s}/",${eol}`).join("");
  });
}

/** Add or update a reel under `root`. Everything is worked out first, so a failure writes nothing. */
export function addReel(page, { root, cover } = {}) {
  const read = (file) => readFileSync(join(root, file), "utf8");
  const content = read(CONTENT);
  const old = JSON.parse(content).find((r) => r.slug === page.slug);
  const reel = { ...old, ...page };
  if (cover) {
    need(existsSync(cover), `cover not found: ${cover}`);
    reel.poster = `/reels/${reel.slug}/cover.jpg`;
  }
  validate(reel);

  const next = writeReel(content, reel);
  const slugs = JSON.parse(next)
    .sort((a, b) => b.postedOn.localeCompare(a.postedOn))
    .map((r) => r.slug);
  const index = slugs.indexOf(reel.slug);
  const links = slugs.map((s) => `/blobby/r/${s}/`);
  const files = {
    [CONTENT]: next,
    [CATALOG_TEST]: placeInList(read(CATALOG_TEST), 'getResources().map((r) => r.slug)).toEqual([', slugs, index, CATALOG_TEST),
    [PAGE_TEST]: placeInList(read(PAGE_TEST), 'expect(hrefs).toEqual([', links, index, PAGE_TEST),
    [HOME_TEST]: writeNewest(read(HOME_TEST), slugs),
  };
  for (const [file, text] of Object.entries(files)) writeFileSync(join(root, file), text);
  if (cover) {
    const to = join(root, "public", "reels", reel.slug, "cover.jpg");
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(cover, to);
  }
  return { slug: reel.slug, updated: Boolean(old) };
}

function main(argv) {
  const [file, flag, cover] = argv;
  if (!file || (argv.length !== 1 && !(argv.length === 3 && flag === "--cover"))) {
    console.error("usage: node scripts/add-reel.mjs <page.json> [--cover file.jpg]");
    return 2;
  }
  try {
    const page = JSON.parse(readFileSync(file, "utf8"));
    const done = addReel(page, { root: resolve(dirname(fileURLToPath(import.meta.url)), ".."), cover });
    console.log(`${done.updated ? "updated" : "added"} ${done.slug}`);
    return 0;
  } catch (e) {
    console.error(e.message);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
