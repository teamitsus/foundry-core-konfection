# Redemption State Machine

**Status:** Draft

## Candidate states

```text
draft
  ↓
reserved
  ↓
paid
  ↓
issued
  ↓
unrevealed
  ↓
claimable
  ↓
redemption_started
  ↓
redeemed
```

Alternative exits:

```text
reserved → cancelled
paid → refunded
issued → support_hold
claimable → expired
redemption_started → support_hold
```

## Core invariants

- one entitlement cannot be redeemed twice
- refunded purchases cannot redeem
- cancelled reservations do not issue ownership
- physical fulfilment requires an auditable redemption record
- support overrides require operator identity and reason
- on-chain state and operational state must not silently disagree
- product inventory must be reserved before final redemption confirmation
