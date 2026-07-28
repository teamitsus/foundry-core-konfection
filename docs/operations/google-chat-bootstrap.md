# Google Chat Bootstrap

**Status:** Pending Workspace setup

## Space

Working name:

```text
CORE — Council
```

Recommended initial settings:

- collaboration space;
- threaded replies enabled;
- history enabled;
- restricted membership;
- external members disabled until reviewed;
- apps limited to approved integrations;
- one human manager;
- `Core Relay` added only after local adapter validation.

An incoming webhook is not a valid message-ingress mechanism. It can post into Google Chat but
cannot receive user messages. Use an interactive Google Chat app endpoint or a Workspace Events
subscription after authentication is implemented.

## Initial topics

- product
- brand
- operations
- finance
- website
- GitHub
- decisions

Topics are conversation threads, not separate permission zones.

## Message convention

```text
Update without mention
```

Adds shared awareness and does not request a response.

```text
@copilot <task>
```

Assigns the full task to Copilot while every other participant receives the digest.

```text
@council <question>
```

Explicitly requests multiple responses and should be used sparingly.

```text
/decision <summary>
```

Requests founder confirmation before recording an approved decision.

## Identity

The first release should use the existing founder Workspace identity. Do not buy an additional Workspace seat for a relay user until an app-authentication path is rejected.

## Domain

Do not transfer the registrar or nameservers for this step.

After an authenticated entry surface is ready and verified:

- add `chat.cor3us.com`;
- preserve all Google Workspace MX, SPF and DKIM records;
- add DMARC through a separately reviewed mail-security change;
- keep the entry surface private until authentication is tested.

Do not point ngrok, localtunnel or another public tunnel at port `4310`. The localhost prototype has
no remote-user authentication and is not a safe Google Chat endpoint.

## Readiness gates

- [ ] Space created
- [ ] Membership and history confirmed
- [ ] Prototype message rules accepted
- [ ] Privacy categories defined
- [ ] API budgets approved
- [ ] Provider keys stored outside GitHub
- [ ] Google Chat observation method selected
- [ ] Dry-run relay receives untagged messages
- [ ] Assigned message produces one route only
- [ ] Founder decision approval verified
- [ ] Recovery and export tested
- [ ] `chat.cor3us.com` preview approved before DNS change
