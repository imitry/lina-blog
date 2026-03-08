---
name: tilda-clean-migration
description: Convert noisy Tilda exports into clean versioned local HTML/CSS/JS with automated cleanup, conditional behavior restoration, responsive Zero-block mobile fixes, and optional noise overlay preservation (quality target: index-codex.v6.html).
---

# Tilda Clean Migration

Use this skill when the user asks to clean/migrate Tilda-exported HTML into portable local files.

## Skill structure

- `SKILL.md`
- `scripts/migrate-tilda.ps1`
- `scripts/audit-migration.ps1`
- `scripts/script-codex.template.js`
- `agents/openai.yaml`

Default behavior script produced by migration:
- `script-codex.v2.js` (includes responsive Zero-block adaptation for mobile/tablet)

## Execution

Run from project root:

```powershell
powershell -ExecutionPolicy Bypass -File .\tilda-clean-migration\scripts\migrate-tilda.ps1 -OutputDir .
```

Preserve visual noise layer:

```powershell
powershell -ExecutionPolicy Bypass -File .\tilda-clean-migration\scripts\migrate-tilda.ps1 -OutputDir . -PreserveNoise
```

Force behavior JS include:

```powershell
powershell -ExecutionPolicy Bypass -File .\tilda-clean-migration\scripts\migrate-tilda.ps1 -OutputDir . -ForceBehavior
```

Disable behavior JS include:

```powershell
powershell -ExecutionPolicy Bypass -File .\tilda-clean-migration\scripts\migrate-tilda.ps1 -OutputDir . -NoBehavior
```

Audit result:

```powershell
powershell -ExecutionPolicy Bypass -File .\tilda-clean-migration\scripts\audit-migration.ps1 -File .\index-codex.html
```

## Implemented conditional logic

- `if latest index-codex.vN.html exists` -> use latest version as base.
- `else` -> use `index.html` as base.
- `if menu/submenu/form/animate markers found` -> include `script-codex.js`.
- `if -ForceBehavior` -> include behavior script regardless of detection.
- `if -NoBehavior` -> remove behavior include regardless of detection.
- `if -PreserveNoise` -> inject a single `.codex-noise-overlay`.
- `else` -> remove existing codex noise overlay blocks.
- `if style-codex.css missing and style.css exists` -> create `style-codex.css`.

## Migration guarantees

- Creates next version file: `index-codex.v(N+1).html`
- Updates pointer file: `index-codex.html` (unless `-NoPointerCopy`)
- Removes extension/editor artifacts (`blabby`, `chakra`, `--vsc-domain`)
- Removes third-party runtime/tracking scripts and GTM noscript iframe
- Removes external Tilda CSS includes
- Repairs common mojibake
- Ensures local css link exists
- Ensures `#joinus` target compatibility (`id` + `name`)

## Behavior guarantees (when enabled)

- Mobile burger toggle
- Submenu open/close logic
- Smooth hash-anchor scroll
- Form validation and submit feedback
- Scroll-triggered animation class start
- Responsive Tilda Zero-block style adaptation on resize/orientation (`data-field-*-res-320/640`)

## Notes

- Keep version history immutable (`index-codex.vN.html` files).
- Use `audit-migration.ps1` before handing off migration result.
- For cross-origin form actions, behavior is best-effort unless migrated to your own backend endpoint.
