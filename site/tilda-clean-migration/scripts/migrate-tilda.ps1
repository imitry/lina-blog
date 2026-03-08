param(
    [string]$SourceHtml = "index.html",
    [string]$BaseName = "index-codex",
    [string]$OutputDir = ".",
    [string]$SourceCss = "style.css",
    [string]$TargetCss = "style-codex.css",
    [string]$BehaviorJs = "script-codex.v2.js",
    [switch]$ForceBehavior,
    [switch]$NoBehavior,
    [switch]$PreserveNoise,
    [switch]$NoPointerCopy
)

$ErrorActionPreference = "Stop"

function Get-LatestVersion {
    param([string]$Dir, [string]$Name)
    $files = Get-ChildItem -Path $Dir -File -Filter "$Name.v*.html" -ErrorAction SilentlyContinue
    $max = 0
    $latestFile = $null
    foreach ($f in $files) {
        if ($f.Name -match "^$([regex]::Escape($Name))\.v(\d+)\.html$") {
            $n = [int]$Matches[1]
            if ($n -gt $max) {
                $max = $n
                $latestFile = $f.FullName
            }
        }
    }
    return @{ Number = $max; File = $latestFile }
}

function Ensure-LocalCssLink {
    param([string]$Html, [string]$CssFile)
    if ($Html -match [regex]::Escape("href=`"$CssFile`"")) { return $Html }
    return ($Html -replace "</head>", "    <link rel=`"stylesheet`" href=`"$CssFile`">`r`n</head>")
}

$outDirFull = (Resolve-Path $OutputDir).Path
$latest = Get-LatestVersion -Dir $outDirFull -Name $BaseName
$next = $latest.Number + 1

$inputPath = if ($latest.File) { $latest.File } else { Join-Path $outDirFull $SourceHtml }
if (-not (Test-Path $inputPath)) {
    throw "Input HTML not found: $inputPath"
}

$html = Get-Content -Path $inputPath -Raw

# Remove extension/editor injections
$html = $html -replace '<html\s+lang="en"\s+style="--vsc-domain:[^"]*">', '<html lang="en">'
$html = [regex]::Replace($html, '(?is)<div id="blabby-chrome-extension-content-view-root"[\s\S]*?(?=</body>)', "")
$html = [regex]::Replace($html, '(?is)<div class="chakra-portal">[\s\S]*?(?=</body>)', "")

# Remove third-party runtime scripts and GTM noscript iframe
$html = [regex]::Replace($html, '(?is)<script\b[^>]*>[\s\S]*?</script>', "")
$html = [regex]::Replace($html, '(?is)<noscript>\s*<iframe[^>]*googletagmanager\.com/ns\.html[^>]*></iframe>\s*</noscript>', "")

# Remove external Tilda CSS links to keep local deterministic styling
$html = [regex]::Replace($html, '(?im)^\s*<link[^>]+href="https://static\.tildacdn\.net[^"]+\.css[^"]*"[^>]*>\s*', "")
$html = [regex]::Replace($html, '(?im)^\s*<link[^>]+href="https://static\.tildacdn\.net/ws/[^"]+\.css[^"]*"[^>]*>\s*', "")

# Strip extension-injected attrs
$html = [regex]::Replace($html, '\sfdprocessedid="[^"]*"', "")

# Safe text normalization (ASCII-only operations)
$html = $html -replace [regex]::Escape("`r`n"), "`r`n"
$html = $html -replace "&#8211;|&ndash;", "-"
$html = $html -replace "&#8212;|&mdash;", "-"

# Anchor target compatibility
$html = $html -replace '<a\s+name="joinus"', '<a id="joinus" name="joinus"'

# Ensure local CSS exists and is linked
$sourceCssPath = Join-Path $outDirFull $SourceCss
$targetCssPath = Join-Path $outDirFull $TargetCss
if ((-not (Test-Path $targetCssPath)) -and (Test-Path $sourceCssPath)) {
    Copy-Item -Path $sourceCssPath -Destination $targetCssPath -Force
}
$html = Ensure-LocalCssLink -Html $html -CssFile $TargetCss

# Detect whether local behavior JS is required
$behaviorNeeded = $false
if ($ForceBehavior) {
    $behaviorNeeded = $true
} elseif ($NoBehavior) {
    $behaviorNeeded = $false
} else {
    if ($html -match 't-menuburger|t-menusub__target-link|<form\s+class="t-form|\bt-animate\b') {
        $behaviorNeeded = $true
    }
}

$scriptInclude = "<script src=`"$BehaviorJs`" defer></script>"
if ($behaviorNeeded) {
    $skillScriptsDir = Split-Path -Parent $MyInvocation.MyCommand.Path
    $templateJsPath = Join-Path $skillScriptsDir "script-codex.template.js"
    $targetJsPath = Join-Path $outDirFull $BehaviorJs
    if ((-not (Test-Path $targetJsPath)) -and (Test-Path $templateJsPath)) {
        Copy-Item -Path $templateJsPath -Destination $targetJsPath -Force
    }
    if ($html -notmatch [regex]::Escape($scriptInclude)) {
        $html = $html -replace "</body>", "    $scriptInclude`r`n</body>"
    }
} else {
    $html = $html -replace [regex]::Escape($scriptInclude), ""
}

# Optional design noise overlay
$noiseBlock = "    <div class=`"codex-noise-overlay`"`r`n        style=`"background-image: url(https://static.tildacdn.net/tild3265-3261-4333-a361-353739633737/noise.gif); background-size: 100px; opacity: 0.1; height: 100%; width: 100%; position: fixed; top: 0; left: 0; z-index: 9999; pointer-events: none;`">`r`n    </div>`r`n"
$html = [regex]::Replace($html, '(?is)\s*<div class="codex-noise-overlay"[\s\S]*?</div>\s*', "`r`n")
if ($PreserveNoise) {
    $html = $html -replace "</body>", ($noiseBlock + "</body>")
}

# Normalize whitespace
$html = [regex]::Replace($html, '(\r?\n){3,}', "`r`n`r`n")

$outVersionName = "$BaseName.v$next.html"
$outVersionPath = Join-Path $outDirFull $outVersionName
Set-Content -Path $outVersionPath -Value $html -Encoding UTF8

if (-not $NoPointerCopy) {
    Copy-Item -Path $outVersionPath -Destination (Join-Path $outDirFull "$BaseName.html") -Force
}

Write-Host "CREATED_VERSION=$outVersionName"
Write-Host "POINTER_FILE=$BaseName.html"
Write-Host "BEHAVIOR_ENABLED=$behaviorNeeded"
Write-Host "NOISE_ENABLED=$($PreserveNoise.IsPresent)"
