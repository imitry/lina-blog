# lina-blog

Tina CMS-managed static Lina blog with versioned codex HTML.

## Structure

- `site/index-codex.v6.html`: target codex page version
- `site/index-codex.html`: latest pointer file
- `site/content/pages/home.json`: Tina-managed source document
- `site/tina/config.ts`: Tina schema and GitHub backend config
- `site/scripts/sync-codex-page.mjs`: writes Tina content to codex HTML files
- `site/scripts/prepare-release.ps1`: builds a release subdirectory snapshot

## Setup

1. Ensure Tina dependencies are available (`tinacms`, `@tinacms/cli`).
2. Copy `site/.env.example` to `.env` (or `site/.env`) and fill values.
3. From `site/` run:
   - `npm run sync:codex`
   - `npm run tina:dev`

## Release folder

From `site/` run:

```powershell
npm run release:prepare
```

This creates a timestamped subdirectory under `site/release/` for handoff/deploy.
