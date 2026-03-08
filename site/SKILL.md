---
name: tilda-clean-migration
description: Migrate noisy Tilda-exported HTML into a clean local version with versioned backups, local CSS, minimal local JS behavior (menu/submenu/anchors/forms), and optional preserved noise overlay as in index-codex.v4.html.
---

# Tilda Clean Migration

Use this skill when a user asks to migrate a Tilda page to a clean portable version (for example: "clean this Tilda garbage", "make codex version", "remove Tilda scripts but keep behavior", "like index-codex.v4.html").

## Target output

- Versioned HTML snapshots: `index-codex.vN.html`
- Latest pointer: `index-codex.html`
- Local styles: `style-codex.css`
- Local behavior JS: `script-codex.js`
- Process notes: `migration_codex.md`

## Required workflow

1. Identify latest version:
- Find `index-codex.v*.html`, pick highest `N`.
- New output is `index-codex.v(N+1).html`.

2. Create new version from latest:
- Copy latest codex file; if none exists, start from `index.html`.

3. Clean HTML:
- Remove extension/editor artifacts (`--vsc-domain`, `blabby-*`, `chakra-*`, shadow roots/toolbars).
- Fix mojibake text in metadata and body.
- Fix malformed links (especially Google Fonts URLs).
- Remove tracking/runtime scripts (Tilda/GA/GTM/amplitude), keep only local script include if needed.

4. Keep/restore local assets:
- Ensure `<link rel="stylesheet" href="style-codex.css">` exists.
- If `style-codex.css` is missing, create it from `style.css`.
- Ensure `<script src="script-codex.js" defer></script>` exists when behavior is needed.

5. Preserve behaviors without Tilda JS:
- Mobile burger toggle.
- Submenu desktop/mobile behavior.
- Smooth internal anchors (`#...` target must exist as `id`/`name`).
- Form validation and submit UX.
- Scroll-trigger animation start for `.t-animate`.

6. Preserve intentional design layers:
- If page had grain/noise design and user wants it, keep one overlay near `</body>`:
  - class `.codex-noise-overlay`
  - `pointer-events: none`
  - fixed full-screen low-opacity.
- Never duplicate overlay blocks.

7. Finalize:
- Copy `index-codex.v(N+1).html` to `index-codex.html`.
- Update `migration_codex.md` when workflow rules change.

## Guardrails

- Do not modify or delete old `index-codex.vN.html` files.
- Keep structure/content order intact unless user asks for redesign.
- Prefer local deterministic dependencies over third-party runtime scripts.
- For cross-origin form actions (like Tilda forms), keep graceful success/error UX and note limitations.

## Audit checklist

- No `blabby|chakra|shadowrootmode|--vsc-domain` leftovers.
- No unwanted third-party scripts.
- `style-codex.css` linked.
- `script-codex.js` linked if behavior required.
- Internal anchors resolve to existing targets (`id` or `name`).
- Menu/submenu/form interactions work.
- `index-codex.html` matches latest version.

## Useful commands

```powershell
rg -n "blabby|chakra|shadowrootmode|--vsc-domain" index-codex.v*.html
rg -n "<script |googletagmanager|amplitude|tilda-stat|gtm.js" index-codex.v*.html
rg -n "href=\"#|id=\"|name=\"joinus\"|script-codex.js|codex-noise-overlay" index-codex.v*.html
rg -n "<form|action=|data-tilda-rule|t-input-error|js-successbox" index-codex.v*.html
```

