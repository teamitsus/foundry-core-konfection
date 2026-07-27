# Digital Edition Architecture Options

**Status:** Decision required

## Option A — Off-chain entitlement

### Flow
- normal account
- card checkout
- numbered edition stored in application database
- redemption checked against server ledger
- optional later mint

### Strengths
- lowest customer friction
- easier refund and support handling
- easier recovery
- lower smart-contract risk

### Weaknesses
- less native ownership
- platform trust required
- later migration complexity

## Option B — Custodial on-chain collectible

### Flow
- normal checkout
- embedded/custodial wallet
- collectible minted after payment
- redemption status coordinated between chain and application

### Strengths
- on-chain provenance
- customer does not need an external wallet
- possible future transfer

### Weaknesses
- custody and recovery complexity
- provider dependency
- refund and redemption reconciliation
- regulatory review

## Option C — Customer-owned wallet

### Flow
- wallet connection
- mint or claim
- customer controls token

### Strengths
- native ownership
- transferability
- ecosystem compatibility

### Weaknesses
- highest friction
- support burden
- phishing risk
- transfer/redemption disputes
- payment and refund complexity

## Codex technical recommendation

**Recommendation status:** Draft; pending founder, legal, payment and accounting approval

Begin with Option A. Validate the account, collection and physical-redemption experience using an off-chain entitlement ledger. Keep a future on-chain adapter isolated and disabled.

This recommendation:

- minimises customer friction
- keeps refunds and recovery operationally understandable
- avoids committing to a chain or custody provider
- allows physical liability to be tested before irreversible issuance
- preserves a later Option B path if evidence justifies it

The proposed component and trust boundaries are documented in [off-chain-reference-architecture.md](off-chain-reference-architecture.md).

No production implementation is approved until legal, payment, accounting and customer-experience review is complete and the decision is recorded in `DECISIONS.md`.
