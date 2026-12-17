// Serves the static export the way GitHub Pages does: under /sandbox-pages/.
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const prefix = "/sandbox-pages";
const port = 4310;
const types = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

const sizeOf = async (file) => {
  const info = await stat(file).catch((error) => {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw error;
  });
  return info?.isFile() ? info.size : null;
};

function send(req, res, file, size, status = 200) {
  const headers = {
    "content-type": types[extname(file)] ?? "application/octet-stream",
    "accept-ranges": "bytes",
  };
  let start = 0;
  let end = size - 1;
  // Video elements ask for byte ranges.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (range && status === 200 && Number(range[1]) < size) {
    start = Number(range[1]);
    if (range[2]) end = Math.min(end, Number(range[2]));
    status = 206;
    headers["content-range"] = `bytes ${start}-${end}/${size}`;
  }
  headers["content-length"] = end - start + 1;
  res.writeHead(status, headers);
  createReadStream(file, { start, end })
    .on("error", (error) => res.destroy(error))
    .pipe(res);
}

async function handle(req, res) {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path === prefix) return res.writeHead(301, { location: `${prefix}/` }).end();
  if (!path.startsWith(`${prefix}/`)) return res.writeHead(404).end("outside the base path");

  let file = resolve(join(root, path.slice(prefix.length)));
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
  if (path.endsWith("/")) file = join(file, "index.html");

  const size = await sizeOf(file);
  if (size !== null) return send(req, res, file, size);
  if ((await sizeOf(join(file, "index.html"))) !== null) {
    return res.writeHead(301, { location: `${path}/` }).end();
  }
  const missing = join(root, "404.html");
  const missingSize = await sizeOf(missing);
  if (missingSize === null) return res.writeHead(404).end("no 404.html: build first");
  send(req, res, missing, missingSize, 404);
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(req.url, error);
    res.writeHead(500).end(String(error));
  });
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}${prefix}/`));
