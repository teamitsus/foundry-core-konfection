import assert from "node:assert/strict";
import test from "node:test";

import {
  AGENTS,
  CouncilStore,
  createMessageEnvelope,
  extractAssignedAgents,
  summarizeText,
} from "../src/relay.mjs";

test("untagged messages remain visible to every agent without triggering a response", () => {
  const store = new CouncilStore();
  const message = store.postMessage({
    text: "The payment architecture moved from Drive to GitHub.",
  });

  assert.deepEqual(message.assignedAgents, []);
  assert.equal(message.responsePolicy, "observe-only");
  assert.equal(message.routes.length, 0);
  assert.deepEqual(message.visibleTo, Object.keys(AGENTS));

  for (const awareness of Object.values(store.snapshot().awareness)) {
    assert.equal(awareness.contextLevel, "digest");
    assert.equal(awareness.willRespond, false);
  }
});

test("mentions assign responsibility without reducing visibility", () => {
  const message = createMessageEnvelope({
    id: "message-1",
    now: new Date("2026-07-27T10:00:00.000Z"),
    text: "@copilot research maintained open-source Google Chat integrations.",
  });

  assert.deepEqual(message.assignedAgents, ["copilot"]);
  assert.deepEqual(message.visibleTo, Object.keys(AGENTS));
  assert.equal(message.routes[0].mode, "dry-run");
  assert.equal(message.routes[0].action, "prepare-github-task");
  assert.deepEqual(message.routes[0].payload.labels, ["agent:copilot", "status:triage"]);
  assert.equal(message.routes[0].payload.createPullRequest, false);
});

test("council mention deliberately assigns all agents", () => {
  assert.deepEqual(extractAssignedAgents("@council review this decision"), Object.keys(AGENTS));
});

test("long messages keep their full text and receive a bounded digest", () => {
  const longText = [
    "@gemini Review the supplier document in Drive.",
    "The document also changes the sizing assumptions and the photography brief.",
    "Everyone should know that the source of truth is now the approved Drive document.",
    "Only Gemini needs to read the full attachment and return the structured findings.",
  ].join(" ");
  const message = createMessageEnvelope({ text: longText });

  assert.equal(message.text, longText);
  assert.ok(message.summary.length <= 241);
  assert.match(message.summary, /…$/u);
  assert.equal(message.routes[0].payload.fullText, longText);
});

test("summaries do not alter short messages", () => {
  assert.equal(summarizeText("Small update."), "Small update.");
});

test("only an explicit approval creates a decision", () => {
  const store = new CouncilStore();
  const message = store.postMessage({
    text: "Karar gerekiyor: GitHub is now the source of truth for code.",
  });

  assert.equal(message.decisionRequested, true);
  assert.equal(store.snapshot().decisions.length, 0);

  const decision = store.approveDecision({
    messageId: message.id,
    approvedBy: "Koray",
    now: new Date("2026-07-27T11:00:00.000Z"),
  });

  assert.equal(decision.status, "approved");
  assert.equal(decision.approvedBy, "Koray");
  assert.equal(store.snapshot().decisions.length, 1);
});

test("agent responses stay visible without creating another route", () => {
  const store = new CouncilStore();
  const assignedMessage = store.postMessage({
    text: "@gemini Review the launch checklist.",
  });
  store.updateRoute({
    messageId: assignedMessage.id,
    agentKey: "gemini",
    patch: { mode: "live", status: "completed" },
  });
  const response = store.recordAgentResponse({
    agentKey: "gemini",
    text: "Kontrol listesi güncel.",
    inReplyTo: assignedMessage.id,
    provider: "gemini-api",
    model: "gemini-test",
    usage: { totalTokens: 18 },
  });

  assert.equal(response.responsePolicy, "agent-response");
  assert.equal(response.routes.length, 0);
  assert.deepEqual(response.visibleTo, Object.keys(AGENTS));
  assert.equal(response.inReplyTo, assignedMessage.id);
  assert.equal(store.snapshot().awareness.gemini.willRespond, true);
});
