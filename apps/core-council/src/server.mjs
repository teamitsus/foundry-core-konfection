import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  classifyGeminiError,
  createGeminiAdapter,
  DEFAULT_GEMINI_MODEL,
} from "./adapters/gemini.mjs";
import { buildSharedDigest, CouncilStore } from "./relay.mjs";

const mode = process.env.CORE_COUNCIL_MODE ?? "dry-run";
if (!["dry-run", "local-relay"].includes(mode)) {
  throw new Error("CORE_COUNCIL_MODE must be dry-run or local-relay.");
}

const host = "127.0.0.1";
const port = Number.parseInt(process.env.CORE_COUNCIL_PORT ?? "4310", 10);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error("CORE_COUNCIL_PORT must be a valid TCP port.");
}

const enabledAdapters = new Set(
  (process.env.CORE_COUNCIL_EXTERNAL_ADAPTERS ?? "disabled")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean),
);
const geminiEnabled = mode === "local-relay" && enabledAdapters.has("gemini");
const geminiAdapter = createGeminiAdapter({
  apiKey: process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? "",
  model: process.env.CORE_COUNCIL_GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL,
});
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, "../public");
const store = new CouncilStore();

const publicFiles = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
]);

function adapterSnapshot() {
  const geminiStatus = !geminiEnabled
    ? "disabled"
    : geminiAdapter.configured
      ? "ready"
      : "blocked";

  return {
    gpt: { status: "disabled", reason: "adapter-not-configured" },
    gemini: {
      status: geminiStatus,
      reason:
        geminiStatus === "blocked"
          ? "missing-api-key"
          : geminiStatus === "disabled"
            ? "adapter-disabled"
            : null,
      model: geminiAdapter.model,
    },
    grok: { status: "disabled", reason: "adapter-not-configured" },
    codex: { status: "preview-only", reason: "github-write-disabled" },
    copilot: { status: "preview-only", reason: "github-write-disabled" },
  };
}

function snapshot() {
  return {
    ...store.snapshot(),
    mode,
    transport: geminiEnabled ? "local-relay" : "local-prototype",
    adapters: adapterSnapshot(),
  };
}

async function dispatchAssignedAgents(message) {
  if (!message.assignedAgents.includes("gemini")) {
    return;
  }

  if (!geminiEnabled || !geminiAdapter.configured) {
    store.updateRoute({
      messageId: message.id,
      agentKey: "gemini",
      patch: {
        mode: "disabled",
        status: "blocked",
        errorCode: geminiEnabled ? "missing-api-key" : "adapter-disabled",
      },
    });
    return;
  }

  store.updateRoute({
    messageId: message.id,
    agentKey: "gemini",
    patch: {
      action: "generate-response",
      mode: "live",
      status: "pending",
      errorCode: null,
    },
  });

  const digest = buildSharedDigest(
    store.messages.filter((candidate) => candidate.id !== message.id),
  );

  try {
    const result = await geminiAdapter.respond({ message, digest });
    const responseMessage = store.recordAgentResponse({
      agentKey: "gemini",
      text: result.text,
      inReplyTo: message.id,
      thread: message.thread,
      provider: "gemini-api",
      model: result.model,
      usage: result.usage,
    });

    store.updateRoute({
      messageId: message.id,
      agentKey: "gemini",
      patch: {
        status: "completed",
        responseMessageId: responseMessage.id,
        model: result.model,
        usage: result.usage,
      },
    });
  } catch (error) {
    store.updateRoute({
      messageId: message.id,
      agentKey: "gemini",
      patch: {
        status: "failed",
        errorCode: classifyGeminiError(error),
      },
    });
  }
}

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
      sendJson(response, 200, { ok: true, mode, host, adapters: adapterSnapshot() });
      return;
    }

    if (request.method === "GET" && requestUrl.pathname === "/api/state") {
      sendJson(response, 200, snapshot());
      return;
    }

    if (request.method === "POST" && requestUrl.pathname === "/api/messages") {
      const input = await readJson(request);
      const message = store.postMessage({
        author: input.author,
        text: input.text,
        thread: input.thread,
      });
      await dispatchAssignedAgents(message);
      sendJson(response, 201, { message, state: snapshot() });
      return;
    }

    if (request.method === "POST" && requestUrl.pathname === "/api/decisions") {
      const input = await readJson(request);
      const decision = store.approveDecision({
        messageId: input.messageId,
        approvedBy: input.approvedBy,
      });
      sendJson(response, 201, { decision, state: snapshot() });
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
  console.log(`Core Council ${mode} listening on http://${host}:${port}`);
});

function stop() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
