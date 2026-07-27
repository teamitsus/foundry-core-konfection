# Codex Handoff — Digital, GitHub and Redeemable Edition Workstream

## Mission

Take ownership of the digital and repository workstream for `core`.

The human/founder workstream will focus primarily on:

- physical product
- underwear cuts
- material selection
- waistband feasibility
- suppliers and manufacturers
- samples
- fit testing
- packaging prototypes
- photography and video
- real-world launch operations

Your workstream covers:

- repository health and project tracking
- e-commerce architecture
- multilingual website implementation
- account and customer-profile systems
- order, payment and shipping integration planning
- digital collection / wallet experience
- redeemable digital-edition architecture
- redemption workflow
- campaign-page requirements
- analytics
- security and privacy
- technical research
- automated checks
- clear documentation for decisions

## Non-negotiable brand rules

The customer-facing brand is:

`core`

The brand signature is:

`an understatement.`

The legal and operational structure is:

`core konfection`

Do not promote `core konfection` as the consumer brand.

Use lowercase `core` in brand-facing examples.

## Current digital funding idea

The team is exploring a limited redeemable digital edition that may help finance the first physical product release.

Working campaign territory:

```text
core
underwritten.
```

`underwritten.` is a Draft campaign line, not an approved permanent brand signature.

The digital edition may eventually:

- be sold in a limited numbered series
- live in a customer account or wallet
- provide a right to redeem an eligible physical product
- remain visible as a collectible after redemption
- record states such as unrevealed, claimable and redeemed
- support access to later editions
- connect to future mystery Second Line releases

This concept is not yet approved for public sale.

It requires:

- Turkish consumer-law review
- crypto/digital-asset legal review
- tax and accounting review
- payment-provider review
- fulfilment-capacity validation
- precise redemption terms
- security review

## Critical safety boundary

Do not:

- deploy a production smart contract
- create a live token sale
- enable public minting
- accept crypto or card payments
- promise financial return
- describe the digital edition as an investment
- add revenue share, profit share or guaranteed appreciation
- publish a campaign date
- enable transferability
- create a coin
- add a live GitHub funding link

until the founder records a separate approved decision in `DECISIONS.md` after professional review.

You may build local prototypes, architecture documents, schemas, mock APIs and non-production UI demonstrations.

## Product and legal truth

Mystery may exist in the message, not in the commercial terms.

A customer must know, before purchase:

- what digital item is received
- whether it is transferable
- what physical entitlement exists
- eligible product category or value
- redemption start and end conditions
- what happens if production is delayed
- refund/cancellation conditions
- fees
- delivery limitations
- identity/account requirements
- what happens after redemption

The product cut, material, size process, colour logic and care details must not be concealed merely to create mystery.

## Recommended technical approach to evaluate

Do not commit to a chain or token standard before comparison.

Evaluate at least:

### Option A — Off-chain entitlement first

- customer pays through normal e-commerce
- account receives a numbered digital edition
- redemption right is held in the application database
- blockchain minting is deferred or optional

### Option B — Custodial wallet and on-chain collectible

- normal card checkout
- wallet abstracted behind customer account
- collectible minted after successful payment
- no seed phrase required in the default experience

### Option C — Customer-owned wallet

- external wallet connection
- on-chain payment or card-to-mint provider
- greater transferability and support complexity

Compare:

- legal exposure
- customer friction
- fraud
- chargebacks
- refunds
- wallet recovery
- transfer policy
- gas and infrastructure cost
- smart-contract risk
- redemption integrity
- Turkish payment-provider compatibility
- accounting
- maintainability

## Required first deliverables

Before implementing a production application:

1. Review the repository and preserve existing work.
2. Create a branch for digital architecture work.
3. Produce an architecture decision document comparing Options A, B and C.
4. Produce a campaign risk and dependency map.
5. Produce a redemption state machine.
6. Produce a customer journey from purchase to physical fulfilment.
7. Produce a data model and API boundary proposal.
8. Produce a threat model.
9. Produce a legal and operational question list.
10. Produce a staged implementation plan.
11. Update the digital task register.
12. Open a draft pull request for review.

## Suggested state model

Treat this as a starting hypothesis:

- `draft`
- `reserved`
- `paid`
- `issued`
- `unrevealed`
- `claimable`
- `redemption_started`
- `redeemed`
- `cancelled`
- `refunded`
- `expired`
- `support_hold`

Do not assume every state belongs on-chain.

## Repository rules

- Repository language is English.
- Customer copy is stored by locale.
- Do not add secrets.
- Do not add personal customer data.
- Do not rewrite approved brand decisions.
- Label uncertainty clearly.
- Update `DECISIONS.md` only for approved decisions.
- Use draft PRs for architectural work.
- Prefer reversible decisions.
- Keep the physical product as the primary source of value.
- Technology must support the brand story, not become the story.

## First response expected from Codex

Return:

1. Current repository summary
2. Proposed file changes
3. Recommended architecture option
4. Important unknowns
5. Legal/professional reviews required
6. First ten digital tasks
7. What you will not implement yet
