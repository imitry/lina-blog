param(
    [string]$Version = "v6"
)

$ErrorActionPreference = "Stop"

$siteRoot = Split-Path -Parent $PSScriptRoot
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$releaseRoot = Join-Path $siteRoot "release"
$releaseDir = Join-Path $releaseRoot ("lina-blog-site-{0}-{1}" -f $Version, $stamp)

New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null

$files = @(
    "index-codex.html",
    ("index-codex.{0}.html" -f $Version),
    "style-codex.css",
    "script-codex.v2.js",
    "package.json",
    ".env.example"
)

foreach ($file in $files) {
    $source = Join-Path $siteRoot $file
    if (Test-Path $source) {
        Copy-Item -Path $source -Destination (Join-Path $releaseDir $file) -Force
    }
}

$directories = @(
    "tina",
    "content",
    "scripts"
)

foreach ($dir in $directories) {
    $source = Join-Path $siteRoot $dir
    if (Test-Path $source) {
        Copy-Item -Path $source -Destination (Join-Path $releaseDir $dir) -Recurse -Force
    }
}

$notes = @"
Release package for Tina-managed Lina blog static site.

Generated: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
Version: $Version

Run order:
1) npm install
2) npm run tina:build
3) serve site root and open /admin
"@

Set-Content -Path (Join-Path $releaseDir "RELEASE_NOTES.txt") -Value $notes -Encoding UTF8
Write-Output "RELEASE_DIR=$releaseDir"
