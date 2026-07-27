# Digital Edition State Machines

**Status:** Draft technical proposal

Payment, entitlement and physical fulfilment must not share one state field. Each lifecycle has a different owner and different exception paths.

## Purchase state

```text
draft
  ↓
reserved
  ↓
payment_pending
  ↓
paid
```

Alternative paths:

```text
draft → cancelled
reserved → cancelled
payment_pending → cancelled
paid → refunded
paid → chargeback_hold
```

Only a verified provider event may move a purchase to `paid`. A client response is never payment evidence.

## Entitlement state

```text
pending
  ↓
issued
  ↓
claimable
  ↓
consumed
```

Alternative paths:

```text
pending → cancelled
issued → suspended
claimable → suspended
claimable → expired
suspended → claimable
```

`consumed` is terminal unless a separately approved compensation process creates a new entitlement. Operators must not silently reopen it.

## Redemption state

```text
not_started
  ↓
selection_pending
  ↓
inventory_reserved
  ↓
confirmed
  ↓
fulfilling
  ↓
fulfilled
```

Alternative paths:

```text
selection_pending → cancelled
inventory_reserved → cancelled
inventory_reserved → support_hold
confirmed → support_hold
fulfilling → failed
failed → support_hold
support_hold → inventory_reserved
support_hold → cancelled
```

## Cross-lifecycle rules

- a purchase can issue an entitlement only after verified `paid`
- `refunded`, `cancelled` or `chargeback_hold` purchases cannot create a claimable entitlement
- only a `claimable` entitlement can start redemption
- one entitlement can have at most one active redemption
- `confirmed` redemption requires a valid inventory reservation
- `fulfilled` redemption consumes the entitlement exactly once
- public collectible presentation is not the source of truth for entitlement validity

## Core invariants

- one entitlement cannot be redeemed twice
- provider retries cannot issue twice
- physical fulfilment requires an auditable redemption record
- support overrides require operator identity, reason and before/after state
- on-chain presentation and operational state must not silently disagree
- product inventory is reserved before final redemption confirmation
- every mutation uses an idempotency key and transactional uniqueness control
