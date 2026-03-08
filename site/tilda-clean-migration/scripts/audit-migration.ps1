param(
    [string]$File = "index-codex.html",
    [string]$BehaviorJs = "script-codex.v2.js",
    [string]$TargetCss = "style-codex.css"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $File)) {
    throw "File not found: $File"
}

$html = Get-Content -Path $File -Raw
$issues = @()

function Check {
    param([bool]$Condition, [string]$Message)
    if (-not $Condition) { $script:issues += $Message }
}

Check (-not ($html -match "blabby|chakra-portal|shadowrootmode|--vsc-domain")) "Extension/editor artifacts still present."
Check ($html -match [regex]::Escape("href=`"$TargetCss`"")) "Missing local CSS link: $TargetCss"

$scriptTags = [regex]::Matches($html, '(?is)<script\b[^>]*>').Count
$scriptCodex = [regex]::Matches($html, [regex]::Escape("<script src=`"$BehaviorJs`" defer></script>")).Count
$trackingHits = [regex]::Matches($html, "googletagmanager|amplitude|tilda-stat|gtm\.js").Count

Check ($trackingHits -eq 0) "Tracking/runtime script markers found."
if ($scriptTags -gt 0) {
    Check ($scriptTags -eq $scriptCodex) "Unexpected script tags found (only local behavior script is allowed)."
}

if ($html -match 'href="#joinus"') {
    Check ($html -match 'id="joinus"|name="joinus"') "Anchor #joinus exists but target id/name is missing."
}

$noiseCount = [regex]::Matches($html, 'class="codex-noise-overlay"').Count
Check ($noiseCount -le 1) "Duplicate noise overlays found."

if ($scriptCodex -gt 0) {
    Check (Test-Path $BehaviorJs) "Behavior script referenced but missing file: $BehaviorJs"
}

if ($issues.Count -eq 0) {
    Write-Host "AUDIT=PASS"
    exit 0
}

Write-Host "AUDIT=FAIL"
$issues | ForEach-Object { Write-Host "- $_" }
exit 1
