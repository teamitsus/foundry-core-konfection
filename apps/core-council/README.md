# Core Council prototype

**Status:** Local-only dry-run prototype

This prototype demonstrates the collaboration rule agreed for `core`:

- every message is visible to the shared context;
- a mention assigns responsibility rather than visibility;
- the assigned agent receives the full message;
- other agents receive a short digest when they are next invoked;
- Copilot and Codex work is represented as a draft GitHub task payload;
- no external model, Google, GitHub or production service is called.

## Run

Requires Node.js 22 or newer. No package installation is required.

```powershell
cd E:\CODEX\core-konfection\apps\core-council
npm test
npm start
```

Open `http://127.0.0.1:4310`.

## Example messages

```text
The payment architecture moved from Drive to GitHub.
```

The message is observed by all agents, but no agent is asked to respond.

```text
@copilot research maintained open-source Google Chat integrations.
```

The message remains visible to all agents and produces a local GitHub-task preview for Copilot.

## Safety boundary

- The server binds to `127.0.0.1`.
- There is no authentication because the prototype is not remotely reachable.
- State is in memory and is cleared when the process stops.
- Provider adapters are deliberately disabled.
- No API keys belong in this directory or in the repository.
- DNS, Google Chat, GitHub issues and model APIs are outside the prototype boundary.

See [the architecture note](../../docs/technical/core-council-architecture.md) before adding an integration.
