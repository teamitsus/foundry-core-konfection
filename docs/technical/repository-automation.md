# Repository Automation

**Status:** Active repository control

The repository uses dependency-free Node.js validation locally and in GitHub Actions. The checks do not deploy, mint, accept payments or require secrets.

## Local command

Run all checks:

```powershell
node scripts/validate-repository.mjs all
```

Run one check group:

```powershell
node scripts/validate-repository.mjs structure
node scripts/validate-repository.mjs boundaries
```

## Repository quality workflow

`.github/workflows/repository-quality.yml` checks:

- required handoff and architecture files
- UTF-8 text
- JSON syntax
- local Markdown links
- Turkish and English content-path parity
- task-register columns, values, IDs and dependencies
- non-production digital-edition fixture boundaries

It runs on pull requests, manual dispatch and pushes to the default branch.

## Digital safety workflow

`.github/workflows/digital-safety.yml` blocks:

- active `.github/FUNDING.yml`
- tracked `.env`
- known contract-deployment configuration
- production infrastructure paths
- workflows with write, OIDC or secret access
- common deployment or contract-broadcast commands
- common committed credential formats
- prohibited financial claims in customer-facing locale content

The workflow deliberately permits documentation, schemas, fixtures and non-production prototypes.

## Workflow security

- `contents: read` is the only declared permission.
- `pull_request_target` is not used.
- checkout credentials are not persisted.
- no repository secret is consumed.
- jobs have a five-minute timeout.
- concurrency cancels stale runs for the same branch.

## Change rule

Changing or removing a safety check requires a reviewed pull request. Enabling production deployment, payment, minting, transfer or an active funding link still requires a separately approved decision in `DECISIONS.md`.
