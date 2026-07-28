# core konfection

`core konfection` is the development and operations repository behind **core**, a men’s underwear brand built around personal style, body confidence and the idea that underwear can become a quiet form of communication.

## Brand hierarchy

| Layer | Name | Usage |
|---|---|---|
| Consumer brand | `core` | Logo, products, website, social media, campaigns, visible packaging |
| Brand signature | `an understatement.` | Select campaigns, homepage, packaging interiors, editorial communication |
| Company / operations | `core konfection` | GitHub, suppliers, investors, invoices, contracts, corporate email, legal notices |
| Legal-name draft | `Core Konfection Tekstil ve Elektronik Ticaret Limited Şirketi` | Pending legal and registry validation |

Primary Turkish proposition:

> **Stil içeriden başlar.**

Brand signature:

> **an understatement.**

## The Second Line System

The first line is always `core`. A second line appears beneath it as a product world, mood, invitation, reply or private message.

```text
core
moon
```

```text
core
ready
```

The system should be discovered rather than explained every time.

## Product worlds

- `core` — refined everyday main collection
- `core drop` — accessible, young and streetwear-influenced
- `core move` — active and performance-focused
- `core moon` — sensual, cinematic and night-oriented
- `core rare` — limited quiet-luxury halo products
- `core for us` — gifting, pairing and personal-message experience

## Launch objective

The working plan targets controlled first sales during week three of a four-week programme. No public launch date will be announced until product, stock, payments, shipping, returns, customer support, size guidance and legal pages are genuinely ready.

## Repository language

The operating language of this repository is English. Customer-facing copy is maintained separately under `content/tr/` and `content/en/`.

## Start here

1. Read `AGENTS.md`
2. Review `docs/brand/brand-foundation.md`
3. Review `ROADMAP.md`
4. Check `docs/project/launch-readiness-checklist.md`
5. Record approved decisions in `DECISIONS.md`

## Status labels

- **Approved** — confirmed
- **Draft** — working material
- **Assumption** — placeholder requiring validation
- **Pending decision** — decision required
- **Future concept** — not required for first launch

## Digital funding exploration

The team is exploring a limited redeemable digital edition as a possible funding path for the first physical release.

Working creative territory:

```text
core
underwritten.
```

This is an exploration, not an active sale.

See:

- [`CODEX_HANDOFF.md`](CODEX_HANDOFF.md)
- [`docs/funding/redeemable-edition-strategy.md`](docs/funding/redeemable-edition-strategy.md)
- [`docs/web3/architecture-options.md`](docs/web3/architecture-options.md)
- [`docs/legal/redeemable-digital-edition-questions.md`](docs/legal/redeemable-digital-edition-questions.md)

## Repository checks

Run the same dependency-free checks used by GitHub Actions:

```powershell
node scripts/validate-repository.mjs all
```

The checks validate repository structure, task data, local documentation links, locale parity and the digital safety boundary. They do not deploy or connect to production services.

## Core Council prototype

The localhost-only collaboration relay lives in [`apps/core-council`](apps/core-council/README.md).

It provides shared awareness, explicit responsibility assignment, bounded summaries and dry-run
GitHub task payloads. An opt-in server-side Gemini adapter can return real `@gemini` responses;
Google Chat ingress, GitHub writes and the other model adapters remain disabled.
