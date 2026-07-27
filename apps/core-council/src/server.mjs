import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CouncilStore } from "./relay.mjs";

const mode = process.env.CORE_COUNCIL_MODE ?? "dry-run";
if (mode !== "dry-run") {
  throw new Error("Only CORE_COUNCIL_MODE=dry-run is supported.");
}

const host = "127.0.0.1";
const port = Number.parseInt(process.env.CORE_COUNCIL_PORT ?? "4310", 10);
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, "../public");
const store = new CouncilStore();

const publicFiles = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
]);

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 32_000) {
      throw new RangeError("Request body is too large.");
    }
  }
  return JSON.parse(body || "{}");
}

async function servePublicFile(response, fileName, contentType) {
  const body = await fs.readFile(path.join(publicDirectory, fileName));
  response.writeHead(200, {
    "content-type": contentType,
    "cache-control": "no-store",
    "content-security-policy":
      "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    "referrer-policy": "no-referrer",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
  });
  response.end(body);
}

const server = http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", `http://${host}:${port}`);

    if (request.method === "GET" && requestUrl.pathname === "/api/health") {
      sendJson(response, 200, { ok: true, mode, host });
      return;
    }

    if (request.method === "GET" && requestUrl.pathname === "/api/state") {
      sendJson(response, 200, store.snapshot());
      return;
    }

    if (request.method === "POST" && requestUrl.pathname === "/api/messages") {
      const input = await readJson(request);
      const message = store.postMessage({
        author: input.author,
        text: input.text,
        thread: input.thread,
      });
      sendJson(response, 201, { message, state: store.snapshot() });
      return;
    }

    if (request.method === "POST" && requestUrl.pathname === "/api/decisions") {
      const input = await readJson(request);
      const decision = store.approveDecision({
        messageId: input.messageId,
        approvedBy: input.approvedBy,
      });
      sendJson(response, 201, { decision, state: store.snapshot() });
      return;
    }

    if (request.method === "GET" && publicFiles.has(requestUrl.pathname)) {
      const [fileName, contentType] = publicFiles.get(requestUrl.pathname);
      await servePublicFile(response, fileName, contentType);
      return;
    }

    sendJson(response, 404, { error: "Not found." });
  } catch (error) {
    const statusCode =
      error instanceof TypeError || error instanceof RangeError || error instanceof SyntaxError
        ? 400
        : 500;
    sendJson(response, statusCode, { error: error.message });
  }
});

server.listen(port, host, () => {
  console.log(`Core Council dry-run listening on http://${host}:${port}`);
});

function stop() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
