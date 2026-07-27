# Threat Model

**Status:** Draft

## Assets

- payment
- entitlement
- collectible ownership
- physical inventory
- account access
- personal data
- redemption rights
- admin permissions

## Threats

- duplicate redemption
- stolen account
- compromised wallet
- fake campaign page
- phishing
- payment chargeback after issuance
- refund without entitlement cancellation
- insider admin misuse
- metadata tampering
- inventory oversubscription
- transfer during redemption
- smart-contract bug
- provider outage
- leaked customer data

## Required controls

- verified account access
- payment webhook verification
- idempotent issuance
- idempotent redemption
- audit logs
- role-based admin access
- two-person approval for sensitive overrides
- inventory reservation
- clear transfer freeze rules
- signed metadata or integrity checks
- incident-response plan
