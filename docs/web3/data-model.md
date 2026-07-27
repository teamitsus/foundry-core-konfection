# Digital Edition Data Model

**Status:** Draft technical proposal

## Entities

### User

- id
- email
- verified_at
- locale
- account_status
- created_at
- updated_at

Addresses and support records remain separate private entities with their own retention rules.

### Edition

- id
- code
- name
- total_supply
- entitlement_type
- redemption_policy_version
- redemption_open_at
- redemption_close_at
- status
- created_at
- updated_at

### EditionSerial

- id
- edition_id
- serial_number
- allocation_state
- created_at

The pair `edition_id + serial_number` is unique.

### Purchase

- id
- user_id
- edition_serial_id
- provider
- provider_payment_reference
- amount
- currency
- state
- paid_at
- refunded_at
- created_at
- updated_at

Provider event identifiers are stored separately and uniquely for idempotent webhook processing.

### Entitlement

- id
- edition_serial_id
- owner_user_id
- purchase_id
- state
- issued_at
- claimable_at
- consumed_at
- version

Only one active entitlement may exist for an edition serial.

### CollectiblePresentation

- id
- entitlement_id
- creative_state
- revealed_at
- public_metadata_version
- chain
- token_contract
- token_id
- minted_at

Chain fields are nullable and unused in the off-chain reference implementation.

### Redemption

- id
- entitlement_id
- user_id
- state
- product_sku
- size
- colour
- inventory_reservation_id
- fulfilment_order_id
- started_at
- confirmed_at
- fulfilled_at
- version

Only one active redemption may exist for an entitlement.

### ProviderEvent

- id
- provider
- provider_event_id
- event_type
- payload_hash
- received_at
- processed_at
- processing_state

The pair `provider + provider_event_id` is unique.

### IdempotencyRecord

- id
- actor_id
- operation
- idempotency_key
- request_hash
- response_status
- response_reference
- created_at
- expires_at

The operation and idempotency key form a unique boundary.

### AuditEvent

- id
- actor_type
- actor_id
- entity_type
- entity_id
- action
- reason
- before
- after
- request_id
- created_at

Audit events are append-only.

### OutboxEvent

- id
- aggregate_type
- aggregate_id
- event_type
- payload
- created_at
- published_at
- attempt_count

Outbox events allow reliable communication with payment, email, inventory and fulfilment adapters without distributing the source of truth.

## Privacy rule

Never expose addresses, payment references, support state, personal messages or other personal data in public token metadata.

The machine-readable non-production example is stored in `data/digital-edition.example.json`, with its schema in `data/schemas/digital-edition.schema.json`.
