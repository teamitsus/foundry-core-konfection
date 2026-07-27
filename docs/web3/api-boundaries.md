# Digital Edition API Boundaries

**Status:** Draft contract proposal
**Environment:** Local, test and sandbox only

## Principles

- API commands express business intent rather than provider operations.
- Every mutation requires authentication, authorisation and an idempotency key.
- Provider webhooks are verified before their events enter the domain.
- Customer and operational data remain private.
- No endpoint mints, transfers or accepts a live payment in the current stage.

## Customer-facing reads

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/editions/{editionId}` | Approved edition facts and entitlement terms |
| `GET` | `/v1/me/collection` | Customer-owned editions and current states |
| `GET` | `/v1/me/entitlements/{entitlementId}` | Private entitlement and redemption availability |
| `GET` | `/v1/me/redemptions/{redemptionId}` | Selection and fulfilment status |

Responses must be locale-aware and must not expose payment references, addresses, internal risk flags or audit data.

## Customer commands

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v1/editions/{editionId}/reservations` | Create a time-limited non-production reservation |
| `POST` | `/v1/entitlements/{entitlementId}/redemptions` | Start one redemption |
| `PUT` | `/v1/redemptions/{redemptionId}/selection` | Select eligible product, size and colour |
| `POST` | `/v1/redemptions/{redemptionId}/confirm` | Confirm after inventory reservation |
| `POST` | `/v1/redemptions/{redemptionId}/cancel` | Cancel where policy permits |

Mutation requests use:

```http
Idempotency-Key: client-generated-unique-value
```

The same key and request must return the original result. Reusing the key with a different request must fail.

## Provider ingress

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v1/webhooks/payments/{provider}` | Verified test payment and refund events |
| `POST` | `/v1/webhooks/fulfilment/{provider}` | Verified sandbox fulfilment updates |

Provider ingress must:

- verify signatures before parsing domain data
- persist the provider event identifier
- reject or safely ignore duplicate events
- place unrecognised transitions on support hold
- never trust client-supplied payment success

## Restricted operator commands

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/v1/admin/entitlements/{id}/hold` | Suspend an entitlement with reason |
| `POST` | `/v1/admin/redemptions/{id}/release` | Release a reviewed support hold |
| `POST` | `/v1/admin/redemptions/{id}/cancel` | Cancel under approved policy |

Every operator command requires role-based access, actor identity, reason, before/after audit data and two-person approval for entitlement restoration or manual consumption.

## Domain boundaries

### Purchase

Owns reservation, test payment state, refund and chargeback state. It does not own product selection.

### Entitlement

Owns edition serial, current account owner, claimability and whether the right has been consumed. It does not own shipping data.

### Redemption

Owns eligible product selection, inventory reservation and fulfilment linkage. It does not change payment state.

### Collectible presentation

Builds private and optional public metadata from approved fields. It does not become the source of truth for entitlement validity.

## Error contract

Errors should return a stable code, a safe customer message and a request identifier. Internal provider responses, stack traces and policy flags must not be exposed.

Example codes:

- `edition_not_available`
- `entitlement_not_claimable`
- `redemption_already_active`
- `inventory_unavailable`
- `idempotency_conflict`
- `support_hold`

## Production gate

Live provider credentials, production domains, contract addresses, mint routes, transfers and real payment acceptance remain blocked by `CODEX_HANDOFF.md` and the campaign readiness checklist.
