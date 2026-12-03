# Live smoke test for a deployed CitraLand Surabaya site.
#   powershell -NoProfile -File scripts/smoke-live.ps1 -BaseUrl "https://citraland-xxxx.netlify.app"
param(
    [Parameter(Mandatory = $true)][string]$BaseUrl,
    [string]$AdminEmail = "admin@citraland.test",
    [string]$AgentEmail = "agent@citraland.test",
    [string]$BuyerEmail = "buyer@citraland.test",
    [string]$Password = "Password123!"
)
$ErrorActionPreference = "Stop"
$base = $BaseUrl.TrimEnd("/")

function Status($sess, $path) {
    try {
        $r = if ($sess) { Invoke-WebRequest -Uri "$base$path" -WebSession $sess -MaximumRedirection 0 -UseBasicParsing -TimeoutSec 30 }
        else { Invoke-WebRequest -Uri "$base$path" -MaximumRedirection 0 -UseBasicParsing -TimeoutSec 30 }
        return [int]$r.StatusCode
    } catch { $resp = $_.Exception.Response; if ($resp) { return [int]$resp.StatusCode } else { return "ERR" } }
}
function Login($email, $password, $cb) {
    $s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    $c = (Invoke-WebRequest -Uri "$base/api/auth/csrf" -WebSession $s -UseBasicParsing -TimeoutSec 30).Content | ConvertFrom-Json
    $null = Invoke-WebRequest -Uri "$base/api/auth/callback/credentials" -Method Post -Body @{ csrfToken = $c.csrfToken; email = $email; password = $password; callbackUrl = $cb } -WebSession $s -UseBasicParsing -ContentType "application/x-www-form-urlencoded" -TimeoutSec 30
    return $s
}
$fail = 0
function Check($label, $cond) { if ($cond) { Write-Host ("  OK   " + $label) -ForegroundColor Green } else { Write-Host ("  FAIL " + $label) -ForegroundColor Red; $script:fail++ } }

Write-Host "== Public pages ==" -ForegroundColor Cyan
Check "/ (200)" ((Status $null "/") -eq 200)
Check "/clusters (200)" ((Status $null "/clusters") -eq 200)
Check "/master-plan (200)" ((Status $null "/master-plan") -eq 200)
Check "/book (200)" ((Status $null "/book") -eq 200)
Check "/app/admin anon (307)" ((Status $null "/app/admin") -eq 307)

Write-Host "== Security headers ==" -ForegroundColor Cyan
$h = (Invoke-WebRequest -Uri "$base/" -UseBasicParsing -TimeoutSec 30).Headers
Check "CSP present" ([bool]$h["Content-Security-Policy"])
Check "X-Frame-Options DENY" ($h["X-Frame-Options"] -eq "DENY")

Write-Host "== Auth + RBAC ==" -ForegroundColor Cyan
$admin = Login $AdminEmail $Password "/app/admin"
Check "admin /app/admin (200)" ((Status $admin "/app/admin") -eq 200)
$agent = Login $AgentEmail $Password "/app/agent"
Check "agent /app/agent (200)" ((Status $agent "/app/agent") -eq 200)
Check "agent /app/admin (307 redirect)" ((Status $agent "/app/admin") -eq 307)
$buyer = Login $BuyerEmail $Password "/account"
Check "buyer /account (200)" ((Status $buyer "/account") -eq 200)

Write-Host ""
if ($fail -eq 0) { Write-Host "SMOKE PASSED" -ForegroundColor Green; exit 0 } else { Write-Host "SMOKE FAILED ($fail)" -ForegroundColor Red; exit 1 }
