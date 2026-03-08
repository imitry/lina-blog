# lina-blog

Tina CMS-managed static Lina blog with clear index-page naming and versioned HTML outputs.

## Structure

- `site/content/pages/index-page.json`: Tina-managed source document for main page
- `site/index.html`: publish target generated from Tina content
- `site/versions/index.v6.html`: versioned archive generated from Tina content
- `site/index-codex.html`: legacy compatibility pointer
- `site/tina/config.ts`: Tina schema and GitHub backend config
- `site/scripts/sync-index-page.mjs`: syncs Tina content to publish/versions outputs
- `site/scripts/prepare-release.ps1`: builds a release subdirectory snapshot

## Setup

1. Ensure Tina dependencies are available (`tinacms`, `@tinacms/cli`).
2. Copy `site/.env.example` to `.env` (or `site/.env`) and fill values.
3. From `site/` run:
   - `npm run sync:index`
   - `npm run tina:dev`

## Release folder

From `site/` run:

```powershell
npm run release:prepare
```

This creates a timestamped subdirectory under `site/release/` for handoff/deploy.
