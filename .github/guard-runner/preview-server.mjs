#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

/**
 * Static-server vs GitHub Pages OWASP header nuance:
 * GitHub Pages CDN does not support custom HTTP response `_headers` files
 * (only HTML `<meta>` tags and edge TLS/HSTS). This local/CI preview server
 * injects the standard OWASP security headers required by
 * EDGE_TLS_OWASP_SYMMETRY with strict CSP matching self-hosted assets.
 */
const SECURITY_HEADERS = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self' https://billing.icestonetech.com https://billing-sandbox.icestonetech.com",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'"
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function resolveStaticFile(repoRoot, rawPathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }

  // Strip leading slashes so path.resolve stays under repoRoot
  const cleanRel = decodedPath.replace(/^\/+/, "");
  const segments = cleanRel.split("/").filter(Boolean);
  if (segments.some((seg) => seg === "." || seg === ".." || seg.startsWith("."))) {
    return null;
  }

  const candidate = path.resolve(repoRoot, cleanRel);
  if (candidate !== repoRoot && !candidate.startsWith(repoRoot + path.sep)) {
    return null;
  }

  if (fs.existsSync(candidate)) {
    const stat = fs.statSync(candidate);
    if (stat.isDirectory()) {
      const indexFile = path.join(candidate, "index.html");
      if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) {
        return indexFile;
      }
      return null;
    }
    if (stat.isFile()) {
      return candidate;
    }
  }

  return null;
}

export async function startPreviewServer(options = {}) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(options.repoDir || path.resolve(__dirname, "../.."));
  const host = options.host || "127.0.0.1";
  const port = Number.isInteger(options.port) ? options.port : 4173;

  const server = http.createServer((req, res) => {
    const method = (req.method || "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8"
      });
      res.end("Method Not Allowed");
      return;
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(req.url || "/", `http://${host}:${port}`);
    } catch {
      res.writeHead(400, {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8"
      });
      res.end("Bad Request");
      return;
    }

    const filePath = resolveStaticFile(repoRoot, parsedUrl.pathname);
    if (!filePath) {
      const notFoundPath = path.join(repoRoot, "404.html");
      const has404 = fs.existsSync(notFoundPath) && fs.statSync(notFoundPath).isFile();
      res.writeHead(404, {
        ...SECURITY_HEADERS,
        "Content-Type": has404 ? "text/html; charset=utf-8" : "text/plain; charset=utf-8"
      });
      if (method === "HEAD") {
        res.end();
      } else if (has404) {
        fs.createReadStream(notFoundPath).pipe(res);
      } else {
        res.end("Not Found");
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": contentType,
      "Cache-Control": "no-store"
    });
    if (method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.removeListener("error", reject);
      resolve();
    });
  });

  const addr = server.address();
  const actualPort = typeof addr === "object" && addr ? addr.port : port;
  const baseUrl = `http://${host}:${actualPort}`;

  return {
    server,
    baseUrl,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      })
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const port = process.env.PREVIEW_PORT ? Number.parseInt(process.env.PREVIEW_PORT, 10) : 4173;
  const host = process.env.PREVIEW_HOST || "127.0.0.1";
  const instance = await startPreviewServer({ host, port });
  console.log(`Preview server listening on ${instance.baseUrl}`);

  const shutdown = async () => {
    await instance.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
