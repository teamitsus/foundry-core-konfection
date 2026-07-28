# Core Council Architecture

**Status:** Local relay prototype / Gemini adapter implemented, pending local key

## Objective

Provide one shared collaboration room where every participant stays aware of project changes while only the responsible participant processes the full task and responds.

The system must reduce copy-paste work without turning every message into five paid model calls.

## Core rule

A mention assigns responsibility. It does not control visibility.

- Every room message enters the shared log.
- Every agent receives the rolling digest the next time that agent is invoked.
- Only mentioned agents receive the full message and are permitted to respond.
- Untagged messages update awareness without triggering a model call.
- Only the founder can approve a decision.

## Participants

| Participant | Primary responsibility | Integration target |
|---|---|---|
| Founder | Priority and final approval | Google Chat user |
| GPT | Product, brand and synthesis | External model adapter |
| Gemini | Workspace and document analysis | Gemini Developer API adapter |
| Grok | Finance, market and counter-analysis | External model adapter |
| Codex | Architecture, implementation and automation | GitHub coding-agent task |
| Copilot | GitHub research, issues, pull requests and reviews | GitHub agent task |

The participant list is a responsibility map, not a hierarchy.

## Source-of-truth map

| Information | Canonical system |
|---|---|
| Conversation | Google Chat / Core Council |
| Tasks | Notion / CORE — Product Development |
| Code, issues and pull requests | GitHub |
| Operations and supplier files | Google Drive |
| Technical decisions | GitHub / `DECISIONS.md` |

Moving an item between systems must create a source-change message in the room and update the rolling digest.

## Proposed deployment shape

```text
chat.cor3us.com
        |
        v
Google Workspace sign-in and room entry
        |
        v
Google Chat: CORE — Council
        |
        v
Core Relay
  |     |      |       |        |
 GPT  Gemini  Grok   Codex   Copilot
  |     |      |       |        |
  +-----+------+-------+--------+
                |
                v
       Summary and source links
```

`chat.cor3us.com` should initially be an authenticated entry/status surface rather than a second message database. Google Chat remains the durable conversation UI.

## Message envelope

Each message is normalized into:

- stable message ID
- author and time
- thread
- full text
- bounded digest
- explicit assigned agents
- links
- decision-request marker
- route previews
- approval state

The prototype in `apps/core-council` implements this envelope without external calls.

## Long-message handling

The original message is retained once. The shared digest records:

1. what changed;
2. assigned owner;
3. whether a decision is required;
4. affected source links.

The assigned agent receives the original text. Other agents receive only the digest when next invoked and may follow the original link when deeper context is needed.

## GitHub routing

Copilot and Codex requests should become well-scoped GitHub tasks with:

- objective
- full request
- acceptance criteria
- base branch
- `agent:copilot` or `agent:codex` label
- source room message ID
- draft-only output by default

Only one coding agent may own writes for an issue. Another agent may review the resulting pull request.

The prototype only prepares a payload. It does not create an issue or start an agent session.

## Current Gemini adapter

The first live provider slice is outbound-only:

1. a user posts a message containing `@gemini`;
2. Core Relay prepares the assigned message and bounded shared digest;
3. the server calls Gemini using the official `@google/genai` SDK;
4. Gemini's answer is stored as an agent response visible to the whole room.

The adapter is disabled unless all of these are true:

- `CORE_COUNCIL_MODE=local-relay`;
- `CORE_COUNCIL_EXTERNAL_ADAPTERS` contains `gemini`;
- `GEMINI_API_KEY` or `GOOGLE_API_KEY` is available only to the server.

The default model is the stable `gemini-2.5-flash`. Provider failures are reduced to safe error
codes, and no credential value is returned to the browser or log.

The unpaid Gemini API tier can use submitted content to improve Google products. Confidential
supplier, customer, payment, credential and unreleased commercial data must remain blocked until
an approved paid privacy boundary exists.

## Google Chat observation

Two implementation paths remain:

### Stage A — low-cost polling

Use a Workspace-authorized Apps Script task to list new public messages at a short interval and pass unseen message IDs to Core Relay.

Advantages:

- no always-on server;
- simple recovery by timestamp;
- suitable for the initial small team.

Limitations:

- not instant;
- Apps Script quotas;
- user authorization lifecycle.

### Stage B — event-driven

Subscribe to message events with the Google Workspace Events API and deliver resource events through Pub/Sub.

Advantages:

- near-real-time;
- reliable message-created events;
- lower polling noise.

Limitations:

- Cloud project and Pub/Sub setup;
- subscription renewal;
- more operational surface.

Start with Stage A. Move to Stage B only after the room proves useful.

An incoming Google Chat webhook cannot receive user messages; it can only post messages into Chat.
Interactive message ingress requires a configured Google Chat app interaction endpoint or a
Workspace Events subscription. Do not expose the unauthenticated localhost server through ngrok or
another tunnel.

## Cost boundary

- Google Chat and the room use the existing Workspace subscription.
- Untagged messages do not invoke a model.
- Model fan-out requires an explicit `@council` instruction.
- Gemini is opt-in per environment; the other external adapters remain disabled until separate API
  budgets and privacy rules are approved.
- Copilot and Codex agent work must respect AI-credit and GitHub Actions budgets.

## Security boundary

Before remote access:

- require Google Workspace authentication;
- restrict membership;
- store provider credentials only in server-side secret stores;
- never expose credentials to the browser or room;
- define retention and deletion;
- exclude customer, payment and confidential supplier data by default;
- log external actions;
- require founder approval for decisions and material writes.

## Prototype limits

The current prototype:

- binds only to localhost;
- stores state only in memory;
- uses deterministic shared summaries;
- can call Gemini only when explicitly enabled with a server-side key;
- does not connect to Google Chat, GitHub writes or Notion;
- does not provide production authentication;
- must not be exposed through `chat.cor3us.com`.
