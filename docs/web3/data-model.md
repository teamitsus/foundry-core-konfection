# Digital Edition Data Model

**Status:** Draft

## Entities

### User
- id
- email
- verified_at
- locale
- account_status

### Edition
- id
- code
- name
- total_supply
- entitlement_type
- redemption_open_at
- redemption_close_at
- status

### Collectible
- id
- edition_id
- serial_number
- owner_user_id
- wallet_address
- chain
- token_contract
- token_id
- issued_at
- state

### Purchase
- id
- user_id
- collectible_id
- payment_reference
- amount
- currency
- payment_state
- refunded_at

### Redemption
- id
- collectible_id
- user_id
- product_sku
- size
- colour
- inventory_reservation_id
- state
- started_at
- completed_at

### AuditEvent
- id
- actor_type
- actor_id
- entity_type
- entity_id
- action
- before
- after
- created_at

## Privacy rule

Never expose addresses, payment references or personal data in public token metadata.
