# Off-Chain Entitlement Reference Architecture

**Status:** Draft technical recommendation
**Commercial status:** Not approved for public sale
**Production status:** No production infrastructure

## Recommendation

Begin with Option A: an off-chain entitlement held in the `core` application database, with any blockchain issuance deferred behind an optional adapter.

This is the least irreversible route for validating the customer experience, physical-product liability and redemption operations. It keeps refunds, account recovery and support understandable while the legal, accounting and payment treatment remains under review.

## Stage-one shape

```text
multilingual storefront and account
                |
        application API
                |
  +-------------+--------------+
  |             |              |
commerce     entitlement     redemption
adapter        ledger         service
  |             |              |
test payment   relational database
adapter        + audit/outbox
                |
        fulfilment adapter
```

The first implementation should remain a modular monolith. Separate services are not justified until load, team boundaries or operational evidence require them.

## Components

### Storefront and account

- Turkish-first and English-supported customer experience
- email-first sign-in and secure recovery
- edition detail and plain-language entitlement terms
- private collection view
- redemption selection flow
- no required wallet or crypto vocabulary

### Application API

- authenticated customer commands
- admin commands protected by role and reason
- idempotency keys for every issuance and redemption mutation
- stable API versioning
- provider-specific logic kept behind adapters

### Relational entitlement ledger

- edition supply and serial allocation
- current entitlement owner
- purchase and refund state
- redemption state
- append-only audit events
- unique constraints that prevent duplicate serials and duplicate consumption

### Commerce and fulfilment adapters

- test-only payment events until approval
- inventory reservation before redemption confirmation
- provider references stored privately
- retryable, idempotent webhook processing
- outbox events for reliable downstream work

### Optional on-chain adapter

The adapter is a future boundary, not a Stage-one dependency.

- disabled by default
- no production contract address
- no public mint
- no transfer support
- no personal or fulfilment data in public metadata
- activation requires a separate approved decision

## Separate state ownership

Do not use one state field for the entire lifecycle.

- purchase state owns reservation, payment, refund and chargeback handling
- entitlement state owns issuance, claimability, suspension and consumption
- redemption state owns selection, inventory reservation and fulfilment

The state definitions are maintained in [redemption-state-machine.md](redemption-state-machine.md).

## Required invariants

1. A paid event can issue an entitlement at most once.
2. A refunded or cancelled purchase cannot create a claimable entitlement.
3. One entitlement can have at most one active redemption.
4. Inventory must be reserved before redemption is confirmed.
5. A fulfilled redemption consumes the entitlement exactly once.
6. Every privileged override records actor, reason, before state and after state.
7. Public metadata never contains customer, payment, address or support data.
8. Provider retries cannot create duplicate side effects.

## Approval dependencies

- exact physical entitlement
- edition liability and fulfilment capacity
- legal classification
- VAT and revenue-recognition treatment
- payment-provider acceptance
- refund and cancellation policy
- privacy review
- founder decision recorded in `DECISIONS.md`

Until those dependencies are complete, this document authorises only schemas, mocks, fixtures and non-production prototypes.
