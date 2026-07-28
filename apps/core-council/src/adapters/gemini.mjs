import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const GEMINI_SYSTEM_INSTRUCTION = [
  "You are Gemini in the core Council.",
  "Your responsibility is Google Workspace, Drive, Sheets, Forms, document analysis and structured findings.",
  "Respond in Turkish unless the user explicitly requests another language.",
  "Be concise, practical and explicit about assumptions.",
  "Never claim that you opened localhost, Drive, a file or a link unless its contents were included in the prompt.",
  "Do not make the founder's final decision. Separate facts, recommendations and open questions.",
  "Do not request or repeat API keys, passwords, payment data or other secrets.",
].join(" ");

export class GeminiAdapterError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "GeminiAdapterError";
    this.code = code;
  }
}

export function buildGeminiPrompt({ message, digest = [] }) {
  const sharedContext =
    digest.length === 0
      ? "No earlier shared updates."
      : digest
          .map(
            (item, index) =>
              `${index + 1}. [${item.thread}] ${item.summary} (owner: ${item.owner.join(", ")})`,
          )
          .join("\n");

  return [
    "[SHARED COUNCIL DIGEST]",
    sharedContext,
    "",
    "[ASSIGNED MESSAGE]",
    message.text,
    "",
    "[RESPONSE CONTRACT]",
    "Answer the assigned request only. Keep the answer useful to the whole council.",
  ].join("\n");
}

function finiteNumber(value) {
  return Number.isFinite(value) ? value : null;
}

export function classifyGeminiError(error) {
  if (error instanceof GeminiAdapterError) {
    return error.code;
  }

  if (error?.name === "AbortError") {
    return "timeout";
  }

  if (
    error?.status === 403 &&
    /project has been denied access/iu.test(String(error?.message ?? ""))
  ) {
    return "project-denied";
  }

  if (error?.status === 401) {
    return "authentication-failed";
  }

  if (error?.status === 403) {
    return "permission-denied";
  }

  if (error?.status === 429) {
    return "quota-exceeded";
  }

  if (typeof error?.status === "number" && error.status >= 500) {
    return "provider-unavailable";
  }

  return "provider-error";
}

export function createGeminiAdapter({
  apiKey = "",
  model = DEFAULT_GEMINI_MODEL,
  timeoutMs = 45_000,
  maxOutputTokens = 900,
  client,
} = {}) {
  const configured = typeof apiKey === "string" && apiKey.trim().length > 0;
  const ai = configured ? (client ?? new GoogleGenAI({ apiKey })) : null;

  return {
    agent: "gemini",
    configured,
    model,

    async respond({ message, digest }) {
      if (!configured || !ai) {
        throw new GeminiAdapterError("Gemini API key is not configured.", "missing-api-key");
      }

      const abortController = new AbortController();
      const timeout = setTimeout(() => abortController.abort(), timeoutMs);

      try {
        const response = await ai.models.generateContent({
          model,
          contents: buildGeminiPrompt({ message, digest }),
          config: {
            abortSignal: abortController.signal,
            httpOptions: { timeout: timeoutMs },
            maxOutputTokens,
            systemInstruction: GEMINI_SYSTEM_INSTRUCTION,
          },
        });
        const text = response.text?.trim();

        if (!text) {
          throw new GeminiAdapterError("Gemini returned no text.", "empty-response");
        }

        return {
          text,
          model: response.modelVersion ?? model,
          usage: {
            inputTokens: finiteNumber(response.usageMetadata?.promptTokenCount),
            outputTokens: finiteNumber(response.usageMetadata?.candidatesTokenCount),
            totalTokens: finiteNumber(response.usageMetadata?.totalTokenCount),
          },
        };
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
