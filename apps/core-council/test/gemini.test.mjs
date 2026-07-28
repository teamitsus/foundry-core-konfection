import assert from "node:assert/strict";
import test from "node:test";

import {
  buildGeminiPrompt,
  classifyGeminiError,
  createGeminiAdapter,
  GeminiAdapterError,
} from "../src/adapters/gemini.mjs";

test("Gemini prompt contains the assigned message and bounded shared context", () => {
  const prompt = buildGeminiPrompt({
    message: { text: "@gemini Review the launch checklist." },
    digest: [
      {
        thread: "general",
        summary: "Packaging source moved to Drive.",
        owner: ["gemini"],
      },
    ],
  });

  assert.match(prompt, /Packaging source moved to Drive/u);
  assert.match(prompt, /@gemini Review the launch checklist/u);
  assert.match(prompt, /Answer the assigned request only/u);
});

test("Gemini adapter remains blocked when no API key is configured", async () => {
  const adapter = createGeminiAdapter();

  assert.equal(adapter.configured, false);
  await assert.rejects(
    adapter.respond({ message: { text: "Hello" }, digest: [] }),
    (error) => error instanceof GeminiAdapterError && error.code === "missing-api-key",
  );
});

test("Gemini adapter returns text and safe usage metadata", async () => {
  let capturedRequest;
  const client = {
    models: {
      async generateContent(request) {
        capturedRequest = request;
        return {
          text: "Kontrol listesi güncel.",
          modelVersion: "gemini-test",
          usageMetadata: {
            promptTokenCount: 12,
            candidatesTokenCount: 6,
            totalTokenCount: 18,
          },
        };
      },
    },
  };
  const adapter = createGeminiAdapter({
    apiKey: "test-key-not-a-secret",
    client,
    model: "gemini-test",
  });
  const result = await adapter.respond({
    message: { text: "@gemini Review this." },
    digest: [],
  });

  assert.equal(result.text, "Kontrol listesi güncel.");
  assert.equal(result.model, "gemini-test");
  assert.deepEqual(result.usage, {
    inputTokens: 12,
    outputTokens: 6,
    totalTokens: 18,
  });
  assert.equal(capturedRequest.model, "gemini-test");
  assert.match(capturedRequest.contents, /@gemini Review this/u);
  assert.ok(capturedRequest.config.abortSignal instanceof AbortSignal);
});

test("Gemini errors are reduced to safe operational codes", () => {
  assert.equal(classifyGeminiError({ status: 429 }), "quota-exceeded");
  assert.equal(
    classifyGeminiError({
      status: 403,
      message: "Your project has been denied access. Please contact support.",
    }),
    "project-denied",
  );
  assert.equal(classifyGeminiError({ status: 403 }), "permission-denied");
  assert.equal(classifyGeminiError({ status: 401 }), "authentication-failed");
  assert.equal(classifyGeminiError({ status: 503 }), "provider-unavailable");
  assert.equal(classifyGeminiError(new Error("opaque provider detail")), "provider-error");
});
