# Core Council prototype

**Status:** Local relay with an optional Gemini API adapter

This prototype demonstrates the collaboration rule agreed for `core`:

- every message is visible to the shared context;
- a mention assigns responsibility rather than visibility;
- the assigned agent receives the full message;
- other agents receive a short digest when they are next invoked;
- Copilot and Codex work is represented as a draft GitHub task payload;
- Gemini can return a real response when the local API adapter is explicitly enabled;
- all other external model, Google Chat and GitHub writes remain disabled.

## Run

Requires Node.js 22 or newer.

```powershell
cd E:\CODEX\core-konfection\apps\core-council
npm install
npm test
npm start
```

Open `http://127.0.0.1:4310`.

The default remains dry-run. To enable Gemini, create the ignored file
`E:\CODEX\core-konfection\.env.local` and set:

```dotenv
CORE_COUNCIL_MODE=local-relay
CORE_COUNCIL_EXTERNAL_ADAPTERS=gemini
CORE_COUNCIL_GEMINI_MODEL=gemini-2.5-flash
GEMINI_API_KEY=your-local-key
```

Never commit `.env.local` or paste its contents into chat.

## Example messages

```text
The payment architecture moved from Drive to GitHub.
```

The message is observed by all agents, but no agent is asked to respond.

```text
@copilot research maintained open-source Google Chat integrations.
```

The message remains visible to all agents and produces a local GitHub-task preview for Copilot.

```text
@gemini Review the current launch checklist and list the blockers.
```

When the Gemini adapter is enabled and configured, the assigned message plus the bounded shared
digest is sent to Gemini. The response is added to the room and remains visible to everyone.

## Safety boundary

- The server binds to `127.0.0.1`.
- There is no authentication because the prototype is not remotely reachable.
- State is in memory and is cleared when the process stops.
- Provider adapters are opt-in and Gemini is the only implemented live adapter.
- API keys stay in the ignored repository-root `.env.local` file or the process environment.
- Provider errors are reduced to safe operational codes before reaching the browser.
- DNS, Google Chat ingress and GitHub issues remain outside the prototype boundary.
- Do not send secrets, payment data, customer data or confidential supplier material.

Google documents that unpaid Gemini API content can be used to improve its products. Keep the
free tier limited to non-confidential work unless a separately approved paid privacy boundary is
in place.

See [the architecture note](../../docs/technical/core-council-architecture.md) before adding an integration.
