import crypto from "node:crypto";

export const AGENTS = Object.freeze({
  gpt: {
    label: "GPT",
    responsibility: "Product, brand, creative direction and decision synthesis",
    adapter: "external-model",
  },
  gemini: {
    label: "Gemini",
    responsibility: "Workspace, Drive, Sheets, Forms and document analysis",
    adapter: "external-model",
  },
  grok: {
    label: "Grok",
    responsibility: "Cost, pricing, market scenarios and counter-arguments",
    adapter: "external-model",
  },
  codex: {
    label: "Codex",
    responsibility: "Architecture, implementation, automation and security",
    adapter: "github-agent",
  },
  copilot: {
    label: "Copilot",
    responsibility: "GitHub issues, pull requests, reviews and open-source research",
    adapter: "github-agent",
  },
});

export const SOURCE_REGISTRY = Object.freeze({
  conversation: "Google Chat / Core Council",
  tasks: "Notion / CORE — Product Development",
  code: "GitHub / korrayt/core-konfection",
  operations: "Google Drive",
  technical_decisions: "GitHub / DECISIONS.md",
});

const agentKeys = Object.keys(AGENTS);
const aliases = new Map([
  ["chatgpt", "gpt"],
  ["gpt", "gpt"],
  ["gemini", "gemini"],
  ["grok", "grok"],
  ["codex", "codex"],
  ["copilot", "copilot"],
]);

function normalizeWhitespace(value) {
  return value.replace(/\s+/gu, " ").trim();
}

export function extractAssignedAgents(text) {
  const assigned = new Set();
  const matches = text.matchAll(/@(chatgpt|gpt|gemini|grok|codex|copilot|all|council)\b/giu);

  for (const match of matches) {
    const mention = match[1].toLowerCase();
    if (mention === "all" || mention === "council") {
      for (const agent of agentKeys) {
        assigned.add(agent);
      }
      continue;
    }
    assigned.add(aliases.get(mention));
  }

  return [...assigned];
}

export function detectLinks(text) {
  return [...text.matchAll(/https?:\/\/[^\s<>)\]]+/giu)].map((match) =>
    match[0].replace(/[.,;:!?]+$/u, ""),
  );
}

export function summarizeText(text, maximumLength = 240) {
  const normalized = normalizeWhitespace(text);

  if (normalized.length <= maximumLength) {
    return normalized;
  }

  const sentences = normalized.split(/(?<=[.!?])\s+/u);
  let summary = "";

  for (const sentence of sentences) {
    const candidate = summary ? `${summary} ${sentence}` : sentence;
    if (candidate.length > maximumLength - 1) {
      break;
    }
    summary = candidate;
    if (summary.length >= Math.floor(maximumLength * 0.55)) {
      break;
    }
  }

  if (!summary) {
    summary = normalized.slice(0, maximumLength - 1).trimEnd();
  }

  return `${summary}…`;
}

export function detectsDecisionRequest(text) {
  return /\b(approval|approve|decision|karar|onay|seçim|secim|hangisi)\b/iu.test(text);
}

function issueTitle(summary) {
  const stripped = summary.replace(/@\w+/gu, "").replace(/\s+/gu, " ").trim();
  const title = stripped.length > 76 ? `${stripped.slice(0, 75).trimEnd()}…` : stripped;
  return title || "Core Council task";
}

export function createRoutePreview(message) {
  return message.assignedAgents.map((agentKey) => {
    const agent = AGENTS[agentKey];

    if (agent.adapter === "github-agent") {
      return {
        agent: agentKey,
        adapter: agent.adapter,
        mode: "dry-run",
        action: "prepare-github-task",
        status: "preview",
        payload: {
          repository: SOURCE_REGISTRY.code.replace("GitHub / ", ""),
          title: issueTitle(message.summary),
          body: [
            "## Core Council handoff",
            "",
            `Source message: ${message.id}`,
            `Thread: ${message.thread}`,
            `Requested agent: ${agent.label}`,
            "",
            "### Full request",
            "",
            message.text,
            "",
            "### Shared context",
            "",
            "Use the current repository instructions and return a draft result for review.",
          ].join("\n"),
          labels: [`agent:${agentKey}`, "status:triage"],
          createPullRequest: false,
        },
      };
    }

    return {
      agent: agentKey,
      adapter: agent.adapter,
      mode: "disabled",
      action: "external-model-call",
      status: "blocked",
      payload: {
        messageId: message.id,
        fullText: message.text,
        sharedDigestRequired: true,
      },
    };
  });
}

export function createMessageEnvelope({
  author = "Koray",
  text,
  thread = "general",
  now = new Date(),
  id = crypto.randomUUID(),
}) {
  if (typeof text !== "string" || !text.trim()) {
    throw new TypeError("Message text is required.");
  }
  if (text.length > 20_000) {
    throw new RangeError("Message text must not exceed 20,000 characters.");
  }

  const assignedAgents = extractAssignedAgents(text);
  const envelope = {
    id,
    author: normalizeWhitespace(author || "Unknown"),
    text: text.trim(),
    summary: summarizeText(text),
    thread: normalizeWhitespace(thread || "general"),
    createdAt: now.toISOString(),
    visibleTo: [...agentKeys],
    assignedAgents,
    responsePolicy: assignedAgents.length > 0 ? "assigned-agents-only" : "observe-only",
    decisionRequested: detectsDecisionRequest(text),
    links: detectLinks(text),
  };

  return {
    ...envelope,
    routes: createRoutePreview(envelope),
  };
}

export function buildSharedDigest(messages, limit = 6) {
  return messages.slice(-limit).map((message) => ({
    messageId: message.id,
    thread: message.thread,
    summary: message.summary,
    owner: message.assignedAgents.length > 0 ? message.assignedAgents : ["unassigned"],
    decisionRequested: message.decisionRequested,
    links: message.links,
  }));
}

export class CouncilStore {
  constructor() {
    this.messages = [];
    this.decisions = [];
  }

  postMessage(input) {
    const message = createMessageEnvelope(input);
    this.messages.push(message);
    return message;
  }

  recordAgentResponse({
    agentKey,
    text,
    inReplyTo,
    thread = "general",
    provider,
    model,
    usage,
    now = new Date(),
    id = crypto.randomUUID(),
  }) {
    const agent = AGENTS[agentKey];
    if (!agent) {
      throw new RangeError("Unknown agent.");
    }

    const message = createMessageEnvelope({
      author: agent.label,
      text,
      thread,
      now,
      id,
    });

    Object.assign(message, {
      agentKey,
      assignedAgents: [],
      decisionRequested: false,
      inReplyTo,
      model,
      provider,
      responsePolicy: "agent-response",
      routes: [],
      usage,
    });
    this.messages.push(message);
    return message;
  }

  updateRoute({ messageId, agentKey, patch }) {
    const message = this.messages.find((candidate) => candidate.id === messageId);
    if (!message) {
      throw new RangeError("Message not found.");
    }

    const route = message.routes.find((candidate) => candidate.agent === agentKey);
    if (!route) {
      throw new RangeError("Agent route not found.");
    }

    Object.assign(route, patch);
    return route;
  }

  approveDecision({ messageId, approvedBy = "Koray", now = new Date() }) {
    const message = this.messages.find((candidate) => candidate.id === messageId);
    if (!message) {
      throw new RangeError("Message not found.");
    }

    const existing = this.decisions.find((decision) => decision.messageId === messageId);
    if (existing) {
      return existing;
    }

    const decision = {
      id: crypto.randomUUID(),
      messageId,
      approvedBy: normalizeWhitespace(approvedBy),
      approvedAt: now.toISOString(),
      summary: message.summary,
      status: "approved",
    };
    this.decisions.push(decision);
    return decision;
  }

  snapshot() {
    const latest = [...this.messages]
      .reverse()
      .find((message) => message.responsePolicy !== "agent-response");
    const awareness = Object.fromEntries(
      agentKeys.map((agentKey) => [
        agentKey,
        {
          lastMessageId: latest?.id ?? null,
          contextLevel: latest?.assignedAgents.includes(agentKey) ? "full" : "digest",
          willRespond: latest?.assignedAgents.includes(agentKey) ?? false,
        },
      ]),
    );

    return {
      mode: "dry-run",
      transport: "local-prototype",
      agents: AGENTS,
      sourceRegistry: SOURCE_REGISTRY,
      messages: this.messages,
      sharedDigest: buildSharedDigest(this.messages),
      decisions: this.decisions,
      awareness,
    };
  }
}
