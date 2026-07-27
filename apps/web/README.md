# core website preview

Status: Draft local preview.

This app is a static-export-ready Next.js 15 preview for the consumer-facing
`core` brand. It is intentionally independent from the paused Core Council
prototype.

## Local use

```powershell
npm install
npm run dev
```

Run commands from `apps/web`.

## Boundaries

- The page does not collect email addresses.
- The heartbeat is off by default and starts only after explicit interaction.
- No analytics, payments, product inventory, NFT, mint or redeem flow is present.
- Static export readiness does not authorize deployment, DNS changes or replacing
  the existing Squarespace page.
