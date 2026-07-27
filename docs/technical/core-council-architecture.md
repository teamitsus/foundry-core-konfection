# Core Council Architecture

**Status:** Prototype / Pending integration approval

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
| Gemini | Workspace and document analysis | External model adapter |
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

## Cost boundary

- Google Chat and the room use the existing Workspace subscription.
- Untagged messages do not invoke a model.
- Model fan-out requires an explicit `@council` instruction.
- External model adapters remain disabled until separate API budgets and privacy rules are approved.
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
- uses deterministic summaries;
- does not connect to Google, GitHub, Notion or model APIs;
- does not provide production authentication;
- must not be exposed through `chat.cor3us.com`.
